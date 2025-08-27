// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title CircleContract
 * @dev Manages staking circles/groups for the ChinguStake platform
 */
contract CircleContract is Ownable, Pausable {
    struct Circle {
        string name;
        address creator;
        uint256 minStake;
        uint256 maxMembers;
        uint256 totalStaked;
        uint256 memberCount;
        bool isActive;
        uint256 createdAt;
    }
    
    struct CircleMember {
        bool isMember;
        uint256 joinedAt;
    }
    
    mapping(uint256 => Circle) public circles;
    mapping(uint256 => mapping(address => CircleMember)) public circleMembers;
    mapping(address => uint256[]) public userCircles;
    
    uint256 public nextCircleId = 1;
    uint256 public totalCircles;
    uint256 public activeCircles;
    
    event CircleCreated(uint256 indexed circleId, address indexed creator, string name);
    event UserJoinedCircle(uint256 indexed circleId, address indexed user);
    event UserLeftCircle(uint256 indexed circleId, address indexed user);
    event CircleUpdated(uint256 indexed circleId, string name, uint256 minStake, uint256 maxMembers);
    event CircleDeactivated(uint256 indexed circleId);
    
    constructor(address initialOwner) Ownable(initialOwner) {}
    
    /**
     * @dev Create a new staking circle
     * @param name The name of the circle
     * @param minStake Minimum stake amount required (in USDT with 6 decimals)
     * @param maxMembers Maximum number of members allowed (0 for unlimited)
     */
    function createCircle(
        string memory name,
        uint256 minStake,
        uint256 maxMembers
    ) external whenNotPaused returns (uint256 circleId) {
        require(bytes(name).length > 0, "Name cannot be empty");
        require(bytes(name).length <= 100, "Name too long");
        require(minStake >= 1e6, "Min stake must be at least 1 USDT"); // 1 USDT minimum
        
        circleId = nextCircleId++;
        
        circles[circleId] = Circle({
            name: name,
            creator: msg.sender,
            minStake: minStake,
            maxMembers: maxMembers,
            totalStaked: 0,
            memberCount: 0,
            isActive: true,
            createdAt: block.timestamp
        });
        
        // Creator automatically joins the circle
        _joinCircle(circleId, msg.sender);
        
        totalCircles++;
        activeCircles++;
        
        emit CircleCreated(circleId, msg.sender, name);
    }
    
    /**
     * @dev Join a circle
     * @param circleId The ID of the circle to join
     */
    function joinCircle(uint256 circleId) external whenNotPaused {
        require(circles[circleId].isActive, "Circle is not active");
        require(!circleMembers[circleId][msg.sender].isMember, "Already a member");
        
        Circle storage circle = circles[circleId];
        if (circle.maxMembers > 0) {
            require(circle.memberCount < circle.maxMembers, "Circle is full");
        }
        
        _joinCircle(circleId, msg.sender);
    }
    
    /**
     * @dev Internal function to add user to circle
     */
    function _joinCircle(uint256 circleId, address user) private {
        circleMembers[circleId][user] = CircleMember({
            isMember: true,
            joinedAt: block.timestamp
        });
        
        userCircles[user].push(circleId);
        circles[circleId].memberCount++;
        
        emit UserJoinedCircle(circleId, user);
    }
    
    /**
     * @dev Leave a circle
     * @param circleId The ID of the circle to leave
     */
    function leaveCircle(uint256 circleId) external {
        require(circleMembers[circleId][msg.sender].isMember, "Not a member");
        require(circles[circleId].creator != msg.sender, "Creator cannot leave");
        
        circleMembers[circleId][msg.sender].isMember = false;
        circles[circleId].memberCount--;
        
        // Remove from user's circles list
        uint256[] storage userCircleList = userCircles[msg.sender];
        for (uint256 i = 0; i < userCircleList.length; i++) {
            if (userCircleList[i] == circleId) {
                userCircleList[i] = userCircleList[userCircleList.length - 1];
                userCircleList.pop();
                break;
            }
        }
        
        emit UserLeftCircle(circleId, msg.sender);
    }
    
    /**
     * @dev Get circle information
     */
    function getCircleInfo(uint256 circleId) external view returns (
        string memory name,
        uint256 totalStaked,
        uint256 memberCount,
        uint256 minStake
    ) {
        Circle memory circle = circles[circleId];
        return (
            circle.name,
            circle.totalStaked,
            circle.memberCount,
            circle.minStake
        );
    }
    
    /**
     * @dev Get all circles a user is member of
     */
    function getUserCircles(address user) external view returns (uint256[] memory) {
        return userCircles[user];
    }
    
    /**
     * @dev Update circle information (only creator)
     */
    function updateCircle(
        uint256 circleId,
        string memory name,
        uint256 minStake,
        uint256 maxMembers
    ) external {
        require(circles[circleId].creator == msg.sender, "Only creator can update");
        require(circles[circleId].isActive, "Circle is not active");
        require(bytes(name).length > 0 && bytes(name).length <= 100, "Invalid name");
        require(minStake >= 1e6, "Min stake must be at least 1 USDT");
        
        Circle storage circle = circles[circleId];
        circle.name = name;
        circle.minStake = minStake;
        circle.maxMembers = maxMembers;
        
        emit CircleUpdated(circleId, name, minStake, maxMembers);
    }
    
    /**
     * @dev Deactivate a circle (only creator or owner)
     */
    function deactivateCircle(uint256 circleId) external {
        require(
            circles[circleId].creator == msg.sender || owner() == msg.sender,
            "Not authorized"
        );
        require(circles[circleId].isActive, "Already deactivated");
        
        circles[circleId].isActive = false;
        activeCircles--;
        
        emit CircleDeactivated(circleId);
    }
    
    /**
     * @dev Update total staked amount in a circle (only staking contract)
     */
    function updateCircleStake(uint256 circleId, uint256 totalStaked) external {
        // This function should only be callable by the StakingContract
        // We'll set this up in deployment
        circles[circleId].totalStaked = totalStaked;
    }
    
    /**
     * @dev Check if user is member of a circle
     */
    function isMember(uint256 circleId, address user) external view returns (bool) {
        return circleMembers[circleId][user].isMember;
    }
    
    /**
     * @dev Get paginated list of active circles
     */
    function getActiveCircles(uint256 offset, uint256 limit) external view returns (
        Circle[] memory circleList,
        uint256 total
    ) {
        uint256 count = 0;
        uint256[] memory activeIds = new uint256[](activeCircles);
        
        // Collect active circle IDs
        for (uint256 i = 1; i < nextCircleId; i++) {
            if (circles[i].isActive) {
                activeIds[count++] = i;
            }
        }
        
        // Apply pagination
        uint256 start = offset;
        uint256 end = offset + limit;
        if (end > count) end = count;
        
        circleList = new Circle[](end - start);
        for (uint256 i = start; i < end; i++) {
            circleList[i - start] = circles[activeIds[i]];
        }
        
        return (circleList, count);
    }
    
    /**
     * @dev Pause contract (emergency)
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    /**
     * @dev Unpause contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }
}