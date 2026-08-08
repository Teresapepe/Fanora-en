// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {ERC1155} from "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";

/// @title Fanora Fan Collectibles
/// @notice Uses ERC-1155 to manage concert commemorative cards, user-customized badges, and quest-limited badges.
/// @dev Each token type can independently configure supply, per-wallet limit, minting window, and transferability.
///      The backend uses a platform operations wallet to issue collectibles; users do not need to provide their own private keys.
contract FanoraCollectibles is ERC1155, AccessControl, Pausable {
    /// @notice Collectible collection name read by wallets, marketplaces, and block explorers.
    string public constant name = "Fanora Collectibles";
    /// @notice Collectible collection symbol read by wallets, marketplaces, and block explorers.
    string public constant symbol = "FANORA";

    /// @notice Role that can create, enable, or disable token types.
    bytes32 public constant TOKEN_TYPE_MANAGER_ROLE = keccak256("TOKEN_TYPE_MANAGER_ROLE");
    /// @notice Role that can mint collectibles to eligible users.
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    /// @notice Role that can update or freeze metadata.
    bytes32 public constant URI_MANAGER_ROLE = keccak256("URI_MANAGER_ROLE");
    /// @notice Role that can pause or resume the collectibles contract.
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    /// @notice Business categories of collectibles supported by Fanora.
    enum TokenCategory {
        /// Concert commemorative card; transferability is decided by configuration at creation time.
        CONCERT_CARD,
        /// User-customized badge; fixed total supply of 1, per-wallet limit of 1, non-transferable.
        CUSTOM_BADGE,
        /// Quest-limited badge; at most 1 per wallet, non-transferable.
        TASK_LIMITED_BADGE,
        /// Limited NFT published by a fan; supply, per-wallet limit, and transfer policy are configurable.
        FAN_LIMITED_NFT
    }

    /// @notice Issuance rules and current state for a single ERC-1155 tokenId.
    struct TokenType {
        TokenCategory category;
        uint256 maxSupply;
        uint256 mintedSupply;
        uint256 perWalletLimit;
        uint64 mintStart;
        uint64 mintEnd;
        bool transferable;
        bool metadataFrozen;
        bool active;
        bool exists;
    }

    // Business errors related to parameters, supply, claim idempotency, and transfer restrictions.
    error InvalidAccount();
    error InvalidTokenId();
    error InvalidMetadataUri();
    error InvalidSupply();
    error InvalidMintWindow();
    error InvalidCategoryConfiguration();
    error TokenTypeAlreadyExists();
    error TokenTypeNotFound();
    error TokenTypeInactive();
    error MintWindowClosed();
    error MaxSupplyExceeded();
    error WalletLimitExceeded();
    error ClaimAlreadyProcessed();
    error MetadataAlreadyFrozen();
    error NonTransferable();

    /// @notice Emitted when a new collectible type has been created.
    event TokenTypeCreated(
        uint256 indexed tokenId,
        TokenCategory indexed category,
        string metadataUri,
        uint256 maxSupply,
        uint256 perWalletLimit,
        uint64 mintStart,
        uint64 mintEnd,
        bool transferable
    );
    /// @notice Emitted when a collectible has been successfully issued.
    event CollectibleMinted(
        address indexed account,
        uint256 indexed tokenId,
        uint256 amount,
        bytes32 indexed claimKey,
        uint256 mintedSupply
    );
    /// @notice Emitted when a collectible's metadata URI is updated.
    event TokenMetadataUpdated(uint256 indexed tokenId, string metadataUri);
    /// @notice Emitted when metadata is permanently frozen; it cannot be modified again after freezing.
    event TokenMetadataFrozen(uint256 indexed tokenId);
    /// @notice Emitted when a collectible type's enabled status changes.
    event TokenTypeStatusChanged(uint256 indexed tokenId, bool active);

    /// @notice The full issuance configuration corresponding to a tokenId.
    mapping(uint256 tokenId => TokenType config) public tokenTypes;
    /// @dev The IPFS metadata URI corresponding to a tokenId.
    mapping(uint256 tokenId => string metadataUri) private _tokenUris;
    /// @notice Processed claim keys, preventing the same business reward from being issued more than once.
    mapping(bytes32 claimKey => bool processed) public processedClaimKeys;
    /// @notice The amount already minted to each wallet for each tokenId.
    mapping(uint256 tokenId => mapping(address account => uint256 amount)) public mintedByWallet;

    /// @param admin The contract's top-level administrator, responsible for assigning roles to different operations wallets.
    constructor(address admin) ERC1155("") {
        if (admin == address(0)) revert InvalidAccount();
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
    }

    /// @notice Creates a new collectible type.
    /// @dev CUSTOM_BADGE and TASK_LIMITED_BADGE enforce the product-defined non-transferability and quantity limits.
    ///      FAN_LIMITED_NFT is used for limited NFTs published directly by fans; supply and per-wallet limit are validated by backend business logic.
    function createTokenType(
        uint256 tokenId,
        TokenCategory category,
        string calldata metadataUri,
        uint256 maxSupply,
        uint256 perWalletLimit,
        uint64 mintStart,
        uint64 mintEnd,
        bool transferable
    ) external onlyRole(TOKEN_TYPE_MANAGER_ROLE) whenNotPaused {
        if (tokenId == 0) revert InvalidTokenId();
        if (tokenTypes[tokenId].exists) revert TokenTypeAlreadyExists();
        _validateMetadataUri(metadataUri);
        uint256 effectivePerWalletLimit =
            category == TokenCategory.FAN_LIMITED_NFT ? maxSupply : perWalletLimit;
        if (maxSupply == 0 || effectivePerWalletLimit == 0 || effectivePerWalletLimit > maxSupply) {
            revert InvalidSupply();
        }
        if (mintEnd <= mintStart) revert InvalidMintWindow();
        if (category == TokenCategory.CUSTOM_BADGE && (maxSupply != 1 || perWalletLimit != 1 || transferable)) {
            revert InvalidCategoryConfiguration();
        }
        if (category == TokenCategory.TASK_LIMITED_BADGE && (perWalletLimit != 1 || transferable)) {
            revert InvalidCategoryConfiguration();
        }

        tokenTypes[tokenId] = TokenType({
            category: category,
            maxSupply: maxSupply,
            mintedSupply: 0,
            perWalletLimit: effectivePerWalletLimit,
            mintStart: mintStart,
            mintEnd: mintEnd,
            transferable: transferable,
            metadataFrozen: false,
            active: true,
            exists: true
        });
        _tokenUris[tokenId] = metadataUri;
        emit TokenTypeCreated(
            tokenId, category, metadataUri, maxSupply, effectivePerWalletLimit, mintStart, mintEnd, transferable
        );
    }

    /// @notice Issues a collectible to a specified wallet.
    /// @dev Also validates claim-key idempotency, issuance window, total supply, and per-wallet limit.
    /// @param claimKey A unique business claim key generated by the backend; a duplicate submission reverts.
    function mintCollectible(address account, uint256 tokenId, uint256 amount, bytes32 claimKey)
        external
        onlyRole(MINTER_ROLE)
        whenNotPaused
    {
        if (account == address(0)) revert InvalidAccount();
        if (amount == 0) revert InvalidSupply();
        if (claimKey == bytes32(0) || processedClaimKeys[claimKey]) revert ClaimAlreadyProcessed();
        TokenType storage config = tokenTypes[tokenId];
        if (!config.exists) revert TokenTypeNotFound();
        if (!config.active) revert TokenTypeInactive();
        if (block.timestamp < config.mintStart || block.timestamp > config.mintEnd) revert MintWindowClosed();
        if (config.mintedSupply + amount > config.maxSupply) revert MaxSupplyExceeded();
        if (mintedByWallet[tokenId][account] + amount > config.perWalletLimit) revert WalletLimitExceeded();

        processedClaimKeys[claimKey] = true;
        config.mintedSupply += amount;
        mintedByWallet[tokenId][account] += amount;
        _mint(account, tokenId, amount, "");
        emit CollectibleMinted(account, tokenId, amount, claimKey, config.mintedSupply);
    }

    /// @notice Updates the IPFS URI for a tokenId before its metadata is frozen.
    function updateTokenMetadata(uint256 tokenId, string calldata metadataUri)
        external
        onlyRole(URI_MANAGER_ROLE)
        whenNotPaused
    {
        TokenType storage config = tokenTypes[tokenId];
        if (!config.exists) revert TokenTypeNotFound();
        if (config.metadataFrozen) revert MetadataAlreadyFrozen();
        _validateMetadataUri(metadataUri);
        _tokenUris[tokenId] = metadataUri;
        emit TokenMetadataUpdated(tokenId, metadataUri);
    }

    /// @notice Permanently freezes a tokenId's metadata; this cannot be undone once frozen.
    function freezeMetadata(uint256 tokenId) external onlyRole(URI_MANAGER_ROLE) whenNotPaused {
        TokenType storage config = tokenTypes[tokenId];
        if (!config.exists) revert TokenTypeNotFound();
        if (config.metadataFrozen) revert MetadataAlreadyFrozen();
        config.metadataFrozen = true;
        emit TokenMetadataFrozen(tokenId);
    }

    /// @notice Enables or disables a collectible type; minting stops once disabled.
    function setTokenTypeActive(uint256 tokenId, bool active)
        external
        onlyRole(TOKEN_TYPE_MANAGER_ROLE)
        whenNotPaused
    {
        TokenType storage config = tokenTypes[tokenId];
        if (!config.exists) revert TokenTypeNotFound();
        config.active = active;
        emit TokenTypeStatusChanged(tokenId, active);
    }

    /// @notice Pauses all minting, configuration, metadata updates, and token transfers.
    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /// @notice Resumes contract operations.
    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    /// @notice Returns the IPFS metadata URI for a given tokenId.
    function uri(uint256 tokenId) public view override returns (string memory) {
        if (!tokenTypes[tokenId].exists) revert TokenTypeNotFound();
        return _tokenUris[tokenId];
    }

    /// @dev The unified ERC-1155 state-update entry point; rejects operations while paused, and non-transferable types only allow minting and burning.
    function _update(address from, address to, uint256[] memory ids, uint256[] memory values) internal override {
        if (paused()) revert EnforcedPause();
        if (from != address(0) && to != address(0)) {
            for (uint256 index = 0; index < ids.length; ++index) {
                if (!tokenTypes[ids[index]].transferable) revert NonTransferable();
            }
        }
        super._update(from, to, ids, values);
    }

    /// @dev Only accepts ipfs:// URIs, to avoid using a mutable HTTP address as the on-chain metadata source.
    function _validateMetadataUri(string calldata metadataUri) private pure {
        bytes memory value = bytes(metadataUri);
        if (
            value.length <= 7 || value[0] != "i" || value[1] != "p" || value[2] != "f" || value[3] != "s"
                || value[4] != ":" || value[5] != "/" || value[6] != "/"
        ) revert InvalidMetadataUri();
    }

    /// @notice Declares that this contract supports the ERC-1155, AccessControl, and other interfaces.
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC1155, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
