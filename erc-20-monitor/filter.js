
function main(stream) {
    const ERC20_ABI = [
        {
            "anonymous": false,
            "inputs": [
                { "indexed": true,  "name": "from",  "type": "address" },
                { "indexed": true,  "name": "to",    "type": "address" },
                { "indexed": false, "name": "value", "type": "uint256" }
            ],
            "name": "Transfer",
            "type": "event"
        }
    ];

    const iface = new ethers.Interface(ERC20_ABI);

    const test1 = {{Test_Test123}};
    const test2 = new ethers.Interface({{Test_Test124}});
    const test3 = {{Test_Test125}};

    const transferTopic = iface.getEvent("Transfer").topicHash;
    const logs = (stream.Data || []).filter(log =>
        log.topics && log.topics[0] && log.topics[0].toLowerCase() === transferTopic
    );
    const decoded = logs.map(log => {
        try {
            const parsed = iface.parseLog({ topics: log.topics, data: log.data });
            return {
                from: parsed.args.from,
                to: parsed.args.to,
                value: parsed.args.value.toString(),
                logAddress: log.address
            };
        } catch(e) {
            return { error: e.message, log };
        }
    });

    return {
        count: decoded.length,
        transfers: decoded
    };
}