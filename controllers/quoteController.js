exports.get = async (req, res) => {
    try {
        const response = await fetch(
            'https://dummyjson.com/quotes/random',
            {
                signal: AbortSignal.timeout(5000)
            }
        );

        if (!response.ok) {
            throw new Error('External API unavailable');
        }

        const data = await response.json();

        if (
            typeof data.quote !== 'string' ||
            typeof data.author !== 'string'
        ) {
            throw new Error('Invalid quote data');
        }

        res.status(200).json({
            quote: data.quote,
            author: data.author,
            source: 'DummyJSON',
            fallback: false
        });

    } catch (err) {
        res.status(502).json({
            error: 'Unable to retrieve motivational quote.'
        });
    }
};