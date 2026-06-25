const fs = require("fs");

class ChatBot {
    constructor(client) {
        this.levels = [];

        var jokes = fs.readFileSync("json/jokes.json");
        var commands = fs.readFileSync("json/commands.json");

        this.jokes = JSON.parse(jokes);
        this.commands = JSON.parse(commands);

        this.stop = {};
        this.levelRe = new RegExp('(?:[a-zA-Z\\d]{3}-[a-zA-Z\\d]{3}-[a-zA-Z\\d]{3})');
        this.commandRe = new RegExp('![a-z]+');
        this.noLevelMsg = 'Sorry there are currently no levels added yet. To add a level use the !add command followed by the level code in this format: xxx-xxx-xxx (!add xxx-xxx-xxx).'

        client.on("part", (channel, username, self) => {
            if (self || this.stop[channel]) {
                return;
            } // Ignore messages from the bot

            if (this.isInQueue(username)) {
                this.remove_level(username);
                client.say(channel, `${username} just left and level has been removed from queue. If this is an error please let me know.`);
            }
        });

        client.on("join", (channel, username, self) => {
            if (self) {
                client.say(channel, `${username} MrDestructoid has joined to help with your mario maker level queue. You can use !stop to stop this bot. For a list of commands use !commands.`);
            }
        });
    }

    addLevelCode(levelCode, context) {
        if (!this.isInQueue(context.username)) {
            this.levels.push({
                username: context.username,
                code: levelCode[0]
            });
        }
    }

    getRandomJoke() {
        const count = this.jokes.length
        const jokeIndex = Math.floor(Math.random() * count)
        return this.jokes[jokeIndex];
    }

    getLevelCode(msg) {
        return this.levelCode = msg.match(this.levelRe);
    }

    remove_level(username) {
        const index = this.levels.findIndex(level => level.username === username);
        if (index !== -1) {
            this.levels.splice(index, 1);
        }
    }

    isMod(context) {
        return (context.badges.broadcaster);
    }

    isInQueue(username) {
        return this.levels.some(level => level.username === username);
    }

    hasLevels() {
        return this.levels.length > 0;
    }

    getLevelCount() {
        return this.levels.length;
    }

    getCurrentLevel() {
        return this.levels[0] || null;
    }

    getNextLevel() {
        return this.levels[1] || null;
    }

    getUserPosition(username) {
        return this.levels.findIndex(level => level.username === username);
    }

    removeCurrentLevel() {
        if (this.levels.length > 0) {
            this.levels.splice(0, 1);
        }
    }
}

module.exports = ChatBot;