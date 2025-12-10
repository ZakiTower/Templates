
function main(stream) {
    const MIN_VALUE_WEI = {{#if MIN_VALUE_WEI.value}}{{MIN_VALUE_WEI.value}}{{else}}undefined{{/if}};
    const MAX_VALUE_WEI = {{#if MAX_VALUE_WEI.value}}{{MAX_VALUE_WEI.value}}{{else}}undefined{{/if}};
    const TOKEN_ADDRESS = {{#if TOKEN_ADDRESS.value}}"{{TOKEN_ADDRESS.value}}"{{else}}undefined{{/if}};
    const FROM_ADDRESS = {{#if FROM_ADDRESS.value}}"{{FROM_ADDRESS.value}}"{{else}}undefined{{/if}};
    const TO_ADDRESS = {{#if TO_ADDRESS.value}}"{{TO_ADDRESS.value}}"{{else}}undefined{{/if}};

    const iface = new ethers.Interface([{
        name: 'Transfer',
        type: 'event',
        inputs: [
            { indexed: true, name: 'from', type: 'address' },
            { indexed: true, name: 'to', type: 'address' },
            { indexed: false, name: 'value', type: 'uint256' }
        ]
    }]);

    const topic = iface.getEvent('Transfer').topicHash;


    const parseERC20 = (log) => {
        try {
            const { args } = iface.parseLog(log);
            return {
                hash: log.transactionHash,
                from: args.from,
                to: args.to,
                value: args.value.toString(),
                address: log.address.toLowerCase()
            };
        } catch {
            return null;
        }
    };

    const erc20Transfers = (stream.logs || [])
        .filter(l => l.topics?.[0]?.toLowerCase() === topic)
        .map(parseERC20)
        .filter(t => {
            if (!t) return false;
            if (MIN_VALUE !== undefined && BigInt(t.value) < BigInt(MIN_VALUE)) return false;
            if (MAX_VALUE !== undefined && BigInt(t.value) > BigInt(MAX_VALUE)) return false;
            if (TOKEN_ADDRESS !== undefined && t.address !== TOKEN_ADDRESS.toLowerCase()) return false;
            if (FROM_ADDRESS !== undefined && t.from.toLowerCase() !== FROM_ADDRESS.toLowerCase()) return false;
            if (TO_ADDRESS !== undefined && t.to.toLowerCase() !== TO_ADDRESS.toLowerCase()) return false;
            return true;
        });

    // If there are no ERC-20 transfers matching the criteria, return null to avoid sending any output
    if (erc20Transfers.length === 0) return null;

    return {
        metadata: stream.metadata,
        count: erc20Transfers.length,
        transfers: erc20Transfers
    };
}
