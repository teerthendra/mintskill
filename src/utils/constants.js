export const CONTRACT_ADDRESS = "0xA0Ef4c2FADFFc0fBF4e736903BC13C24dB7F31a2";
export const CONTRACT_ABI = [
	{ "inputs": [], "stateMutability": "nonpayable", "type": "constructor" },
	{
		"anonymous": false,
		"inputs": [
			{ "indexed": true, "internalType": "address", "name": "buyer", "type": "address" },
			{ "indexed": true, "internalType": "address", "name": "seller", "type": "address" },
			{ "indexed": false, "internalType": "uint256", "name": "totalAmount", "type": "uint256" },
			{ "indexed": false, "internalType": "uint256", "name": "fee", "type": "uint256" }
		],
		"name": "CoursePurchased", "type": "event"
	},
	{
		"inputs": [], "name": "admin",
		"outputs": [{ "internalType": "address", "name": "", "type": "address" }],
		"stateMutability": "view", "type": "function"
	},
	{
		"inputs": [{ "internalType": "address payable", "name": "seller", "type": "address" }],
		"name": "purchaseCourse", "outputs": [], "stateMutability": "payable", "type": "function"
	}
];