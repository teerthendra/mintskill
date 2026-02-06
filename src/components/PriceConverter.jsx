import { useReadContract } from 'wagmi';

const AGGREGATOR_ABI = [{"inputs":[],"name":"latestRoundData","outputs":[{"internalType":"uint80","name":"roundId","type":"uint80"},{"internalType":"int256","name":"answer","type":"int256"},{"internalType":"uint256","name":"startedAt","type":"uint256"},{"internalType":"uint256","name":"updatedAt","type":"uint256"},{"internalType":"uint80","name":"answeredInRound","type":"uint80"}],"stateMutability":"view","type":"function"}];

export default function PriceConverter({ ethAmount }) {
  const { data } = useReadContract({
    address: '0x694AA1769357215DE4FAC081bf1f309aDC325306', // Sepolia ETH/USD
    abi: AGGREGATOR_ABI,
    functionName: 'latestRoundData',
  });

  const usdPrice = data ? (Number(data[1]) / 10**8) * (ethAmount || 0) : 0;

  return (
    <span className="text-gray-500 text-sm font-medium">
       ≈ ${usdPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
    </span>
  );
}