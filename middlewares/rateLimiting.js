const rateLimit = require("express-rate-limit");
const {RedisStore} = require("rate-limit-redis");

const Redis = require("ioredis")


const redisClient = new Redis({
  host: "127.0.0.1",
  port: 6379

})

const limiter = rateLimit({
    store: new RedisStore({
        sendCommand: (...args) => redisClient.call(...args)
    }),
  windowMs: 1 * 60 * 1000, 
  max: 5, 
  message: "Too many requests, try again later"
});

module.exports = ({
    limiter : limiter
})