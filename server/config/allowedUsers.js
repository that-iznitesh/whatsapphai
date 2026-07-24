// Only these 2 users are allowed to use the app.
// Credentials + display names come from .env (see .env.example)

const getAllowedUsers = () => [
  {
    username: process.env.USER1_USERNAME,
    password: process.env.USER1_PASSWORD,
    name: process.env.USER1_NAME || process.env.USER1_USERNAME,
  },
  {
    username: process.env.USER2_USERNAME,
    password: process.env.USER2_PASSWORD,
    name: process.env.USER2_NAME || process.env.USER2_USERNAME,
  },
];

// Given a username, returns the *other* user (since it's always a 1-to-1 chat)
const getOtherUser = (username) => {
  const users = getAllowedUsers();
  return users.find((u) => u.username !== username);
};

const findUser = (username) => {
  const users = getAllowedUsers();
  return users.find((u) => u.username === username);
};

module.exports = { getAllowedUsers, getOtherUser, findUser };
