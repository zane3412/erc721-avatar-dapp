import { useState, useEffect } from "react";
import { ethers, BrowserProvider } from "ethers";
import nftAbi from "./ZaneNFT.json";
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"


function AvatarDapp() {
    const [address, setAddress] = useState(null);

    const [nfts, setNfts] = useState([]);

    const nftAddress = "0x8BC534F5aBF514A1c4D60456A2CF0f05044DcdA8";

    console.log(window.ethereum)
    console.log(ethers)

    const provider = new BrowserProvider(window.ethereum);

    let contract;
    // ✅ 2. 获取 signer（MetaMask 当前选中的账户）
    provider.getSigner().then(signer  => {
        console.log(signer)
        contract = new ethers.Contract(nftAddress, nftAbi.abi, signer );
    })

    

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

    const mintNft = async () => {
        if (address) {
            let json = {
                "name": "Zane",
                "description": "Zane NFT",
                "image": "https://cdn.pixabay.com/photo/2020/12/11/03/51/dessert-5821863_640.jpg"
            }
            const tx = await contract.mintAvatar("0x98ACcBf0C7511595b8C0aF13Ae1465518f0a1ebe", JSON.stringify(json));
            const receipt = await tx.wait();
            console.log(receipt);
        } else {
            alert("请先连接钱包");
            return;
        }
    }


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
            <div class="m-10 shadow-xl min-h-96 p-8">
                {!address && <Button onClick={connectWallet}>连接钱包</Button>}

                {address && <div>已连接地址: {address}</div>}

                <div class="flex flex-row">
                    <div class="basis-64 mt-2 mr-2">
                        <div class="mb-2">
                            <Input placeholder="请输入NFT名称" />
                        </div>

                        <div class="mb-2">
                            <Input placeholder="请输入NFT描述" />
                        </div>
                        <div>
                            <Input placeholder="请输入NFT图片链接" />
                        </div>
                        <Button onClick={mintNft}>铸造NFT</Button>
                    </div>
                    <div class="basis-64">
                        <div>
                            {nfts.map((nft, index) => (
                                <div key={index}>
                                    <div style={{ width: 150 }}>
                                        <img src={nft.image} alt={nft.name} style={{ width: 150, height: 150 }} />
                                        <p class="text-blue-600">{nft.name}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>


            </div>
        </>
    );
}



export default AvatarDapp;
