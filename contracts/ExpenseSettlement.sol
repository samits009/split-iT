// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title Split-iT - Decentralized Group Expense Settlement
 * @notice A smart contract for tracking shared expenses and enabling trustless settlements
 * @dev Implements the Pull Payment pattern for secure withdrawals
 */
contract ExpenseSettlement {
    
    // ============ Structs ============
    
    struct Group {
        string name;
        address[] members;
        bool exists;
        uint256 createdAt;
    }
    
    struct Expense {
        uint256 id;
        uint256 groupId;
        address paidBy;
        uint256 amount;
        string ipfsCid;      // IPFS CID for receipt/metadata
        string category;
        uint256 timestamp;
        bool settled;
    }
    
    struct Balance {
        int256 amount;       // Positive = owed to user, Negative = user owes
    }
    
    // ============ State Variables ============
    
    address public owner;
    uint256 public groupCounter;
    uint256 public expenseCounter;
    
    mapping(uint256 => Group) public groups;
    mapping(uint256 => Expense) public expenses;
    mapping(uint256 => mapping(address => int256)) public groupBalances;
    mapping(address => uint256) public withdrawableBalances;
    
    // ============ Events ============
    
    event GroupCreated(uint256 indexed groupId, string name, address indexed creator);
    event MemberAdded(uint256 indexed groupId, address indexed member);
    event MemberRemoved(uint256 indexed groupId, address indexed member);
    event ExpenseAdded(
        uint256 indexed expenseId, 
        uint256 indexed groupId, 
        address indexed paidBy, 
        uint256 amount,
        string ipfsCid
    );
    event SettlementCalculated(uint256 indexed groupId);
    event FundsDeposited(address indexed from, uint256 amount);
    event FundsWithdrawn(address indexed to, uint256 amount);
    
    // ============ Modifiers ============
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    modifier groupExists(uint256 _groupId) {
        require(groups[_groupId].exists, "Group does not exist");
        _;
    }
    
    modifier onlyGroupMember(uint256 _groupId) {
        require(isMember(_groupId, msg.sender), "Not a group member");
        _;
    }
    
    // ============ Constructor ============
    
    constructor() {
        owner = msg.sender;
    }
    
    // ============ Group Management ============
    
    /**
     * @notice Create a new expense group
     * @param _name Name of the group
     * @param _members Initial members of the group
     */
    function createGroup(string memory _name, address[] memory _members) external returns (uint256) {
        groupCounter++;
        
        Group storage newGroup = groups[groupCounter];
        newGroup.name = _name;
        newGroup.exists = true;
        newGroup.createdAt = block.timestamp;
        
        // Add creator as first member
        newGroup.members.push(msg.sender);
        
        // Add other members
        for (uint i = 0; i < _members.length; i++) {
            if (_members[i] != msg.sender && _members[i] != address(0)) {
                newGroup.members.push(_members[i]);
            }
        }
        
        emit GroupCreated(groupCounter, _name, msg.sender);
        return groupCounter;
    }
    
    /**
     * @notice Add a member to a group
     * @param _groupId ID of the group
     * @param _member Address of the new member
     */
    function addMember(uint256 _groupId, address _member) 
        external 
        groupExists(_groupId) 
        onlyGroupMember(_groupId) 
    {
        require(!isMember(_groupId, _member), "Already a member");
        groups[_groupId].members.push(_member);
        emit MemberAdded(_groupId, _member);
    }
    
    /**
     * @notice Check if an address is a member of a group
     */
    function isMember(uint256 _groupId, address _addr) public view returns (bool) {
        address[] memory members = groups[_groupId].members;
        for (uint i = 0; i < members.length; i++) {
            if (members[i] == _addr) return true;
        }
        return false;
    }
    
    /**
     * @notice Get all members of a group
     */
    function getGroupMembers(uint256 _groupId) external view returns (address[] memory) {
        return groups[_groupId].members;
    }
    
    // ============ Expense Management ============
    
    /**
     * @notice Add a new expense to a group
     * @param _groupId ID of the group
     * @param _amount Amount paid (in wei for ETH, or smallest unit)
     * @param _ipfsCid IPFS CID of the receipt/metadata
     * @param _category Expense category
     */
    function addExpense(
        uint256 _groupId,
        uint256 _amount,
        string memory _ipfsCid,
        string memory _category
    ) 
        external 
        groupExists(_groupId) 
        onlyGroupMember(_groupId) 
        returns (uint256) 
    {
        require(_amount > 0, "Amount must be positive");
        
        expenseCounter++;
        
        expenses[expenseCounter] = Expense({
            id: expenseCounter,
            groupId: _groupId,
            paidBy: msg.sender,
            amount: _amount,
            ipfsCid: _ipfsCid,
            category: _category,
            timestamp: block.timestamp,
            settled: false
        });
        
        // Update group balances
        _updateBalances(_groupId, msg.sender, _amount);
        
        emit ExpenseAdded(expenseCounter, _groupId, msg.sender, _amount, _ipfsCid);
        return expenseCounter;
    }
    
    /**
     * @notice Update balances when expense is added
     * @dev Splits expense equally among all group members
     */
    function _updateBalances(uint256 _groupId, address _paidBy, uint256 _amount) internal {
        address[] memory members = groups[_groupId].members;
        uint256 memberCount = members.length;
        
        // Calculate share per member
        uint256 sharePerMember = _amount / memberCount;
        
        // Payer is owed by others
        groupBalances[_groupId][_paidBy] += int256(_amount - sharePerMember);
        
        // Each other member owes their share
        for (uint i = 0; i < memberCount; i++) {
            if (members[i] != _paidBy) {
                groupBalances[_groupId][members[i]] -= int256(sharePerMember);
            }
        }
    }
    
    // ============ Settlement (Pull Payment Pattern) ============
    
    /**
     * @notice Deposit funds to cover your debts
     * @dev Funds are held in contract until withdrawn by creditors
     */
    function depositForSettlement(uint256 _groupId) 
        external 
        payable 
        groupExists(_groupId) 
        onlyGroupMember(_groupId) 
    {
        require(msg.value > 0, "Must deposit positive amount");
        
        int256 myBalance = groupBalances[_groupId][msg.sender];
        require(myBalance < 0, "You don't owe anything");
        
        uint256 owed = uint256(-myBalance);
        uint256 toDeposit = msg.value > owed ? owed : msg.value;
        
        // Update group balance
        groupBalances[_groupId][msg.sender] += int256(toDeposit);
        
        // Distribute to creditors proportionally
        _distributeToCreditors(_groupId, toDeposit);
        
        // Refund excess
        if (msg.value > toDeposit) {
            payable(msg.sender).transfer(msg.value - toDeposit);
        }
        
        emit FundsDeposited(msg.sender, toDeposit);
    }
    
    /**
     * @notice Distribute deposited funds to creditors
     */
    function _distributeToCreditors(uint256 _groupId, uint256 _amount) internal {
        address[] memory members = groups[_groupId].members;
        uint256 totalOwed = 0;
        
        // Calculate total owed to creditors
        for (uint i = 0; i < members.length; i++) {
            int256 balance = groupBalances[_groupId][members[i]];
            if (balance > 0) {
                totalOwed += uint256(balance);
            }
        }
        
        // Distribute proportionally
        for (uint i = 0; i < members.length; i++) {
            int256 balance = groupBalances[_groupId][members[i]];
            if (balance > 0 && totalOwed > 0) {
                uint256 share = (_amount * uint256(balance)) / totalOwed;
                withdrawableBalances[members[i]] += share;
                groupBalances[_groupId][members[i]] -= int256(share);
            }
        }
    }
    
    /**
     * @notice Withdraw your available funds (Pull Payment)
     * @dev Users must call this to receive their settlements
     */
    function withdraw() external {
        uint256 amount = withdrawableBalances[msg.sender];
        require(amount > 0, "No funds to withdraw");
        
        withdrawableBalances[msg.sender] = 0;
        
        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "Withdrawal failed");
        
        emit FundsWithdrawn(msg.sender, amount);
    }
    
    // ============ View Functions ============
    
    /**
     * @notice Get your balance in a group
     * @return Positive = you are owed, Negative = you owe
     */
    function getMyBalance(uint256 _groupId) external view returns (int256) {
        return groupBalances[_groupId][msg.sender];
    }
    
    /**
     * @notice Get your withdrawable balance
     */
    function getWithdrawableBalance() external view returns (uint256) {
        return withdrawableBalances[msg.sender];
    }
    
    /**
     * @notice Get expense details
     */
    function getExpense(uint256 _expenseId) external view returns (Expense memory) {
        return expenses[_expenseId];
    }
    
    /**
     * @notice Get net flows for settlement
     * @dev Calculates who owes whom in a group
     */
    function getNetFlows(uint256 _groupId) 
        external 
        view 
        groupExists(_groupId) 
        returns (address[] memory, int256[] memory) 
    {
        address[] memory members = groups[_groupId].members;
        int256[] memory balances = new int256[](members.length);
        
        for (uint i = 0; i < members.length; i++) {
            balances[i] = groupBalances[_groupId][members[i]];
        }
        
        return (members, balances);
    }
}
