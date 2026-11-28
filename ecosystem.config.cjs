module.exports = {
  apps: [
    {
      name: "todo-api",
      script: "./server.js",
      cwd: "/var/www/todo-api",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
};
