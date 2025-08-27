// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title USDT Token
 * @dev Implementation of the USDT Token for Kaia Network
 */
contract USDT is ERC20, ERC20Burnable, Ownable {
    uint8 private constant _decimals = 6; // USDT uses 6 decimals
    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 10**6; // 1 billion USDT max supply
    
    mapping(address => bool) public minters;
    
    event MinterAdded(address indexed minter);
    event MinterRemoved(address indexed minter);
    
    modifier onlyMinter() {
        require(minters[msg.sender] || owner() == msg.sender, "Not authorized to mint");
        _;
    }
    
    constructor(address initialOwner) ERC20("Tether USD", "USDT") Ownable(initialOwner) {
        // Mint initial supply to owner for distribution
        _mint(initialOwner, 100_000_000 * 10**6); // 100 million initial supply
    }
    
    function decimals() public pure override returns (uint8) {
        return _decimals;
    }
    
    function mint(address to, uint256 amount) public onlyMinter {
        require(totalSupply() + amount <= MAX_SUPPLY, "Exceeds max supply");
        _mint(to, amount);
    }
    
    function addMinter(address minter) external onlyOwner {
        require(minter != address(0), "Invalid minter address");
        minters[minter] = true;
        emit MinterAdded(minter);
    }
    
    function removeMinter(address minter) external onlyOwner {
        minters[minter] = false;
        emit MinterRemoved(minter);
    }
    
    function isMinter(address account) external view returns (bool) {
        return minters[account] || owner() == account;
    }
}