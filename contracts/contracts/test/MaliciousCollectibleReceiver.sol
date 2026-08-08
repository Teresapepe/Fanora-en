// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IERC1155Receiver} from "@openzeppelin/contracts/token/ERC1155/IERC1155Receiver.sol";
import {IERC165} from "@openzeppelin/contracts/utils/introspection/IERC165.sol";

interface IFanoraCollectibles {
    /// @notice The minimal collectible-minting interface needed for testing.
    function mintCollectible(address account, uint256 tokenId, uint256 amount, bytes32 claimKey) external;
}

/// @title Malicious ERC-1155 Receiver Test Contract
/// @notice Attempts to mint again inside the receive callback for a collectible, used to verify that the claim key and supply limits prevent reentrant duplicate claims.
/// @dev For automated testing only; should not be deployed to production, and is not part of the Fanora business contracts.
contract MaliciousCollectibleReceiver is IERC1155Receiver {
    /// @notice The FanoraCollectibles contract under test.
    IFanoraCollectibles public immutable collectibles;
    /// @notice The tokenId to attempt to mint again after the first receipt.
    uint256 public immutable tokenId;
    /// @notice The claim key used in the reentrancy attempt.
    bytes32 public immutable claimKey;

    /// @param collectiblesAddress The address of the collectibles contract under test.
    /// @param collectibleTokenId The tokenId attempted during reentrancy.
    /// @param reentryClaimKey The claimKey used during reentrancy.
    constructor(address collectiblesAddress, uint256 collectibleTokenId, bytes32 reentryClaimKey) {
        collectibles = IFanoraCollectibles(collectiblesAddress);
        tokenId = collectibleTokenId;
        claimKey = reentryClaimKey;
    }

    /// @notice Callback for receiving a single ERC-1155 token.
    /// @dev Deliberately attempts to mint again inside the callback; the expected failure is caught, and the standard acceptance selector is returned afterward.
    function onERC1155Received(address, address, uint256, uint256, bytes calldata) external returns (bytes4) {
        try collectibles.mintCollectible(address(this), tokenId, 1, claimKey) {} catch {}
        return this.onERC1155Received.selector;
    }

    /// @notice Callback for receiving a batch of ERC-1155 tokens; confirms receipt directly.
    function onERC1155BatchReceived(address, address, uint256[] calldata, uint256[] calldata, bytes calldata)
        external
        pure
        returns (bytes4)
    {
        return this.onERC1155BatchReceived.selector;
    }

    /// @notice Declares support for the ERC-1155 Receiver and ERC-165 interfaces.
    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return interfaceId == type(IERC1155Receiver).interfaceId || interfaceId == type(IERC165).interfaceId;
    }
}
