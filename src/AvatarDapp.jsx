import { useState, useEffect } from "react";
import { ethers, BrowserProvider } from "ethers";
import nftAbi from "./ZaneNFT.json";

function AvatarDapp() {
    const [address, setAddress] = useState(null);

    const [nfts, setNfts] = useState([]);

    const nftAddress = "0x8BC534F5aBF514A1c4D60456A2CF0f05044DcdA8";

    console.log(window.ethereum)
    console.log(ethers)

    const provider = new BrowserProvider(window.ethereum);
    const contract = new ethers.Contract(nftAddress, nftAbi.abi, provider);



    const connectWallet = async () => {
        if (window.ethereum) {
            try {
                const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
                setAddress(accounts[0]);
            } catch (err) {
                console.error("Wallet connection failed:", err);
            }
        } else {
            alert("请安装 MetaMask");
        }
    };


    const getTokenIds = async (userAddress) => {
        const tokenIds = [];
        const nextId = await contract.nextTokenId();
        for (let id = 1; id < nextId; id++) {
            try {
                const owner = await contract.ownerOf(id);
                if (owner.toLowerCase() === userAddress.toLowerCase()) {
                    tokenIds.push(id);
                }
            } catch {
                continue; // token burned
            }
        }

        return tokenIds;
    };



    const getTokenMetadata = async (tokenId) => {
        const tokenUri = await contract.tokenURI(tokenId);

        // tokenURI 通常是 IPFS 或 HTTP 链接
        const response = await fetch(tokenUri);
        const metadata = await response.json();

        return metadata; // 通常包含 {name, description, image} 
    };


    useEffect(() => {
        if (!address) return;

        const fetchNFTs = async () => {
            const tokenIds = await getTokenIds(address);
            const nftData = [];

            for (const tokenId of tokenIds) {
                const metadata = await getTokenMetadata(tokenId);
                nftData.push(metadata);
            }

            setNfts(nftData);
        };

        fetchNFTs();
    }, [address]);

    return (
        <>
            <div>
                {!address && <button onClick={connectWallet}>连接钱包</button>}
                <div className="nft-gallery">
                    {nfts.map((nft, index) => (
                        <div key={index} className="nft-item">
                            <img src={nft.image} alt={nft.name} style={{ width: 150, height: 150 }} />
                            <p>{nft.name}</p>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}



export default AvatarDapp;
