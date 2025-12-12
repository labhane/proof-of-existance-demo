// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ProofOfExistence {
    struct Record {
        address owner;
        uint256 timestamp;
    }

    mapping(bytes32 => Record) public records;

    event DocumentRegistered(bytes32 indexed fileHash, address indexed owner, uint256 timestamp);

    function register(bytes32 fileHash) external {
        require(fileHash != bytes32(0), "Empty hash");
        require(records[fileHash].timestamp == 0, "Already registered");
        records[fileHash] = Record({owner: msg.sender, timestamp: block.timestamp});
        emit DocumentRegistered(fileHash, msg.sender, block.timestamp);
    }

    function isRegistered(bytes32 fileHash)
        external
        view
        returns (bool registered, address owner, uint256 timestamp)
    {
        Record memory r = records[fileHash];
        return (r.timestamp != 0, r.owner, r.timestamp);
    }
}