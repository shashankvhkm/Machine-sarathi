const jwt = require('jsonwebtoken');

const TTL_SECONDS = 5 * 60;

function issueStreamToken(userId, videoId, options = {}) {
  return jwt.sign(
    {
      uid: userId,
      vid: videoId,
      purpose: 'video-stream',
      preview: options.preview || false
    },
    process.env.JWT_SECRET,
    { expiresIn: TTL_SECONDS }
  );
}

function verifyStreamToken(token) {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (decoded.purpose !== 'video-stream') {
    throw new Error('Invalid token purpose');
  }

  return decoded;
}

module.exports = {
  issueStreamToken,
  verifyStreamToken
};