// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";

/// @title Fanora Membership Identity Credential
/// @notice Mints a non-transferable ERC-721 identity credential for formal members, and updates the on-chain identity display as the membership level changes.
/// @dev Each wallet can hold only one valid identity at a time. The tokenId stays the same across upgrades; metadataUri points to Pinata/IPFS.
///      The backend uses only the platform operations wallet to perform minting and upgrades; users do not need to provide the platform with private keys.
contract FanoraMembershipIdentity is ERC721, AccessControl, Pausable {
    /// @notice Role that can mint identities for verified formal members.
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    /// @notice Role that can sync membership-level changes, supporting both upgrades and downgrades.
    bytes32 public constant LEVEL_MANAGER_ROLE = keccak256("LEVEL_MANAGER_ROLE");
    /// @notice Role that can update the metadata URI while the level stays unchanged.
    bytes32 public constant URI_MANAGER_ROLE = keccak256("URI_MANAGER_ROLE");
    /// @notice Role that can pause or resume write operations on the identity contract.
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    /// @notice On-chain membership level configuration.
    struct LevelConfig {
        /// @dev The level's rank value, used by the frontend and indexers to understand relative level standing.
        uint64 rank;
        /// @dev Whether new minting or upgrading to this level is allowed.
        bool active;
        /// @dev Used to distinguish "not configured" from "configured but disabled".
        bool exists;
    }

    // Business errors for non-transferable identity, invalid parameters, duplicate operations, etc.
    error Soulbound();
    error InvalidAccount();
    error InvalidMetadataUri();
    error InvalidLevel();
    error InvalidLevelRank();
    error IdentityAlreadyExists();
    error OperationAlreadyProcessed();
    error SameMembershipLevel();
    error EmptyReason();

    /// @notice Emitted when the admin creates or toggles a membership level.
    event MembershipLevelConfigured(uint256 indexed levelId, uint64 rank, bool active);
    /// @notice Emitted when a new identity has finished minting.
    event IdentityMinted(
        address indexed account,
        uint256 indexed tokenId,
        uint256 indexed levelId,
        bytes32 operationId,
        string metadataUri,
        uint256 metadataVersion
    );
    /// @notice Emitted when a level change and its metadata update have completed.
    event MembershipLevelUpdated(
        address indexed account,
        uint256 indexed tokenId,
        uint256 indexed previousLevelId,
        uint256 nextLevelId,
        bytes32 operationId,
        string metadataUri,
        uint256 metadataVersion
    );
    /// @notice Emitted when the level is unchanged and only the metadata is updated.
    event IdentityMetadataUpdated(
        address indexed account,
        uint256 indexed tokenId,
        bytes32 indexed operationId,
        string metadataUri,
        uint256 metadataVersion
    );
    /// @notice Emitted when the admin revokes and burns an identity.
    event IdentityRevoked(
        address indexed account,
        uint256 indexed tokenId,
        bytes32 indexed operationId,
        string reason
    );

    /// @dev tokenId increments starting from 1; 0 is specifically reserved to mean "no identity".
    uint256 private _nextTokenId = 1;
    /// @notice The valid identity tokenId currently held by a wallet.
    mapping(address account => uint256 tokenId) public identityTokenOf;
    /// @notice The membership level ID currently corresponding to each identity tokenId.
    mapping(uint256 tokenId => uint256 levelId) public membershipLevelOf;
    /// @notice The metadata version number, making it easier for the backend and indexers to detect updates.
    mapping(uint256 tokenId => uint256 version) public metadataVersionOf;
    /// @dev The IPFS metadata URI corresponding to a tokenId.
    mapping(uint256 tokenId => string metadataUri) private _tokenUris;
    /// @notice The on-chain level configuration corresponding to a levelId.
    mapping(uint256 levelId => LevelConfig config) public membershipLevels;
    /// @notice Processed backend operation IDs, used to guarantee idempotency of on-chain write operations.
    mapping(bytes32 operationId => bool processed) public processedOperationIds;

    /// @param admin The contract's top-level administrator, responsible for configuring levels and assigning the various operations roles.
    constructor(address admin) ERC721("Fanora Membership Identity", "FANORA-ID") {
        if (admin == address(0)) revert InvalidAccount();
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
    }

    /// @notice Creates, enables, or disables a membership level.
    /// @dev The rank of an existing level cannot be modified, to avoid changing the historical upgrade ordering.
    /// @param levelId The level ID corresponding to the membership_levels table in the database.
    /// @param rank The level's ordering value; a higher number means a higher level.
    /// @param active Whether minting or upgrading to this level is allowed.
    function configureMembershipLevel(uint256 levelId, uint64 rank, bool active)
        external
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        if (levelId == 0) revert InvalidLevel();
        if (rank == 0) revert InvalidLevelRank();
        LevelConfig storage current = membershipLevels[levelId];
        if (current.exists && current.rank != rank) revert InvalidLevelRank();
        membershipLevels[levelId] = LevelConfig({rank: rank, active: active, exists: true});
        emit MembershipLevelConfigured(levelId, rank, active);
    }

    /// @notice Mints a unique, non-transferable identity for a formal member.
    /// @param account The wallet address receiving the identity.
    /// @param levelId The initial membership level ID.
    /// @param metadataUri The ipfs:// metadata address generated by the backend via Pinata.
    /// @param operationId A unique operation ID generated by the backend, preventing retries from causing duplicate minting.
    /// @return tokenId The tokenId of the new identity.
    function mintIdentity(address account, uint256 levelId, string calldata metadataUri, bytes32 operationId)
        external
        onlyRole(MINTER_ROLE)
        whenNotPaused
        returns (uint256 tokenId)
    {
        _validateOperation(operationId);
        if (account == address(0)) revert InvalidAccount();
        if (identityTokenOf[account] != 0) revert IdentityAlreadyExists();
        _validateActiveLevel(levelId);
        _validateMetadataUri(metadataUri);

        processedOperationIds[operationId] = true;
        tokenId = _nextTokenId++;
        identityTokenOf[account] = tokenId;
        membershipLevelOf[tokenId] = levelId;
        metadataVersionOf[tokenId] = 1;
        _tokenUris[tokenId] = metadataUri;
        _safeMint(account, tokenId);
        emit IdentityMinted(account, tokenId, levelId, operationId, metadataUri, 1);
    }

    /// @notice Syncs an existing identity to a new membership level, switching to that level's corresponding metadata at the same time.
    /// @dev The tokenId stays the same; the level can go up or down. The level is determined by cumulative FAN earned, and is not affected by deductions from the spendable FAN balance.
    function updateMembershipLevel(
        uint256 tokenId,
        uint256 nextLevelId,
        string calldata metadataUri,
        bytes32 operationId
    ) external onlyRole(LEVEL_MANAGER_ROLE) whenNotPaused {
        _requireOwned(tokenId);
        _validateOperation(operationId);
        _validateActiveLevel(nextLevelId);
        _validateMetadataUri(metadataUri);

        uint256 previousLevelId = membershipLevelOf[tokenId];
        if (previousLevelId == nextLevelId) revert SameMembershipLevel();

        processedOperationIds[operationId] = true;
        membershipLevelOf[tokenId] = nextLevelId;
        uint256 version = ++metadataVersionOf[tokenId];
        _tokenUris[tokenId] = metadataUri;
        emit MembershipLevelUpdated(
            ownerOf(tokenId), tokenId, previousLevelId, nextLevelId, operationId, metadataUri, version
        );
    }

    /// @notice Updates identity metadata while the membership level stays unchanged, e.g. to redraw a downloadable membership card or fix Pinata content.
    function updateIdentityMetadata(uint256 tokenId, string calldata metadataUri, bytes32 operationId)
        external
        onlyRole(URI_MANAGER_ROLE)
        whenNotPaused
    {
        address account = _requireOwned(tokenId);
        _validateOperation(operationId);
        _validateMetadataUri(metadataUri);
        processedOperationIds[operationId] = true;
        uint256 version = ++metadataVersionOf[tokenId];
        _tokenUris[tokenId] = metadataUri;
        emit IdentityMetadataUpdated(account, tokenId, operationId, metadataUri, version);
    }

    /// @notice Revokes and burns a membership identity, while allowing that wallet to mint a new identity again in the future.
    /// @param reason A non-empty audit reason, recorded in the event.
    function revokeIdentity(uint256 tokenId, bytes32 operationId, string calldata reason)
        external
        onlyRole(DEFAULT_ADMIN_ROLE)
        whenNotPaused
    {
        address account = _requireOwned(tokenId);
        _validateOperation(operationId);
        if (bytes(reason).length == 0) revert EmptyReason();
        processedOperationIds[operationId] = true;
        identityTokenOf[account] = 0;
        _burn(tokenId);
        emit IdentityRevoked(account, tokenId, operationId, reason);
    }

    /// @notice Pauses minting, upgrades, metadata updates, and revocation.
    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /// @notice Resumes identity write operations.
    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    /// @notice Returns the IPFS URI of the identity's metadata.
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        return _tokenUris[tokenId];
    }

    /// @dev SBTs do not allow authorizing transfer of a single token.
    function approve(address, uint256) public pure override {
        revert Soulbound();
    }

    /// @dev SBTs do not allow authorizing an operator for batch transfers.
    function setApprovalForAll(address, bool) public pure override {
        revert Soulbound();
    }

    /// @dev The unified state-update entry point for OpenZeppelin ERC-721; only allows minting and burning, and rejects transfers between wallets.
    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) revert Soulbound();
        return super._update(to, tokenId, auth);
    }

    /// @dev Validates that the operation ID is non-empty and unprocessed, implementing backend retry idempotency.
    function _validateOperation(bytes32 operationId) private view {
        if (operationId == bytes32(0) || processedOperationIds[operationId]) revert OperationAlreadyProcessed();
    }

    /// @dev Validates that the target level is configured and enabled.
    function _validateActiveLevel(uint256 levelId) private view {
        LevelConfig memory level = membershipLevels[levelId];
        if (!level.exists || !level.active) revert InvalidLevel();
    }

    /// @dev Only accepts ipfs:// URIs, to avoid writing a mutable HTTP address into the identity credential.
    function _validateMetadataUri(string calldata metadataUri) private pure {
        bytes memory value = bytes(metadataUri);
        if (
            value.length <= 7 || value[0] != "i" || value[1] != "p" || value[2] != "f" || value[3] != "s"
                || value[4] != ":" || value[5] != "/" || value[6] != "/"
        ) revert InvalidMetadataUri();
    }

    /// @notice Declares that this contract supports the ERC-721, AccessControl, and other interfaces.
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
