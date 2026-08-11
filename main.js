
//Part 1:
//===============================================================
//Question 1:
// The Node.js Event Loop is the mechanism that allows Node.js
// to perform non-blocking and asynchronous operations even though
// JavaScript code runs mainly on a single thread. 
//It continuously checks whether there are tasks that need 
//to be executed and processes their callbacks when the required 
//operations are completed. For example, when Node.js 
//starts a file-reading operation, it does not wait for the file 
//to be completely read. Instead, it continues executing other code 
//and later handles the file's callback when the operation finishes.
//===============================================================
//Question 2:
// Libuv is a C library that provides Node.js 
// with its underlying support for asynchronous I/O 
// and the Event Loop. It handles operations such as 
// file system access, networking, timers, and 
// other tasks that should not block the main JavaScript thread.
// Libuv also provides a thread pool for operations that cannot be performed
// asynchronously directly by the operating system.
//===============================================================
//Question 3:
// When Node.js encounters an asynchronous operation, 
// such as reading a file or making a network request, 
// it starts the operation without blocking the main JavaScript thread.
// Depending on the operation, Node.js uses the operating system's asynchronous
// mechanisms or Libuv's thread pool to perform the work. While the operation is running,
//the Event Loop continues executing other JavaScript code. Once the operation is completed, 
//its callback or Promise continuation is placed in the appropriate queue. 
//The Event Loop then processes it when the call stack is available, 
//allowing Node.js to continue running without waiting for every operation to finish.
//===============================================================
//Question 4:
// The Call Stack is where JavaScript keeps track of the functions 
// that are currently being executed. When a function is called, 
// it is added to the stack, and when it finishes, it is removed. 
// The Event Queue contains callbacks and other tasks that are ready 
// to be executed after asynchronous operations have completed.
// The Event Loop connects these components by continuously checking 
// whether the Call Stack is empty and whether there are tasks waiting 
// to be processed. If the Call Stack is empty, the Event Loop takes a 
// ready callback from the appropriate queue and moves it to the Call Stack for execution.
//===============================================================
//Question 5:
// The Node.js Thread Pool is a group of background threads provided 
// by Libuv that can perform certain operations without blocking 
// the main JavaScript thread. It is mainly used for operations 
// such as file system tasks, DNS lookups, cryptographic operations,
// and compression. By default, the Libuv thread pool contains 
// 4 threads but it can be changed.
//===============================================================
//Question 6:
// Blocking code stops the main JavaScript thread from continuing until
// the operation is finished. For example, fs.readFileSync() blocks 
// execution while the file is being read. This can reduce the performance 
// of a Node.js application, especially when handling many users. 
// Non-blocking code, such as fs.readFile(), starts the operation 
// and allows Node.js to continue executing other code while waiting for the result.
// When the operation finishes, its callback or Promise is handled by the Event Loop. 
//===============================================================
//Part 2:
const express = require("express");
const fs = require("node:fs");
const path = require("node:path");
const app = express();
const filePath = path.join(__dirname, "users.json");
app.use(express.json());
function readUsers() {
    try {
        const data = fs.readFileSync(filePath, "utf8");
        return JSON.parse(data);
    } catch (error) {
        console.error("Error reading users.json:", error.message);
        return [];
    }
}
function writeUsers(users) {
    fs.writeFileSync(filePath, JSON.stringify(users));
}
//===============================================================
//Question 1: POST 
app.post("/user", (req, res) => {
    const { name, age, email } = req.body;

    if (!name || age === undefined || !email) {
        return res.status(400).json({
            message: "name, age and email are required"
        });
    }

    const users = readUsers();

    const emailExists = users.some(
        user => user.email.toLowerCase() === email.toLowerCase()
    );

    if (emailExists) {
        return res.status(409).json({
            message: "Email already exists"
        });
    }

    const newId =
        users.length === 0
            ? 1
            : Math.max(...users.map(user => Number(user.id))) + 1;

    const newUser = {
        id: newId,
        name,
        age: Number(age),
        email
    };

    users.push(newUser);
    writeUsers(users);

    res.status(201).json({
        message: "User added successfully",
        user: newUser
    });
});
//===============================================================
//Question 2: Patch 
app.patch("/user/:id", (req, res) => {
    const id = Number(req.params.id);
    const { name, age, email } = req.body;

    const users = readUsers();
    const user = users.find(user => Number(user.id) === id);

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }
    if (email !== undefined) {
        const emailExists = users.some(
            existingUser =>
                Number(existingUser.id) !== id &&
                existingUser.email.toLowerCase() === email.toLowerCase()
        );

        if (emailExists) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        user.email = email;
    }

    if (name !== undefined) {
        user.name = name;
    }

    if (age !== undefined) {
        user.age = Number(age);
    }

    writeUsers(users);

    res.status(200).json({
        message: "User updated successfully",
        user
    });
});
//===============================================================
//Question 3: Delete
app.delete("/user/:id", (req, res) => {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
        return res.status(400).json({
            message: "User ID is required"
        });
    }

    const users = readUsers();
    const userIndex = users.findIndex(user => Number(user.id) === id);

    if (userIndex === -1) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    const deletedUser = users.splice(userIndex, 1)[0];
    writeUsers(users);

    res.status(200).json({
        message: "User deleted successfully",
        user: deletedUser
    });
});

app.delete("/user", (req, res) => {
    const idFromRequest = req.body.id;
    const id = Number(idFromRequest);

    if (!idFromRequest || Number.isNaN(id)) {

        return res.status(400).json({
            message: "User ID is required"
        });
    }

    const users = readUsers();
    const userIndex = users.findIndex(user => Number(user.id) === id);

    if (userIndex === -1) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    const deletedUser = users.splice(userIndex, 1)[0];
    writeUsers(users);

    res.status(200).json({
        message: "User deleted successfully",
        user: deletedUser
    });
});
//===============================================================
//Question 4: GET
app.get("/user/getByName", (req, res) => {
    const { name } = req.query;

    if (!name) {
        return res.status(400).json({
            message: "Name query parameter is required"
        });
    }

    const users = readUsers();

    const user = users.find(
        user => user.name.toLowerCase() === name.toLowerCase()
    );

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json(user);
});
//===============================================================
//Question 5: GET
app.get("/user", (req, res) => {
    const users = readUsers();

    res.status(200).json(users);
});
//===============================================================
//Question 6: GET
app.get("/user/filter", (req, res) => {
    const minAge = Number(req.query.minAge);

    if (req.query.minAge === undefined || Number.isNaN(minAge)) {
        return res.status(400).json({
            message: "minAge query parameter must be a number"
        });
    }

    const users = readUsers();

    const filteredUsers = users.filter(
        user => Number(user.age) >= minAge
    );

    res.status(200).json(filteredUsers);
});
//===============================================================
//Question 7: GET 
app.get("/user/:id", (req, res) => {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
        return res.status(400).json({
            message: "Invalid user ID"
        });
    }

    const users = readUsers();

    const user = users.find(user => Number(user.id) === id);

    if (!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json(user);
});

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});
