exports.login = (req, res) => {
    const { username } = req.body;
    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }
    // In a real app, we might check if the username is taken or generate a token.
    // For this local chat, we just acknowledge the name.
    res.status(200).json({ message: 'Login successful', username });
};
