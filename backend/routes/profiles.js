const express = require("express");
const router = express.Router();
const Profile = require("../models/profile.js");

// adding a new profile
router.post("/create-profile", async(req,res) => {
    try{
        const {name} = req.body;

        if(!name){
            return res.status(400).json({error: "Name required"});
        }

        const check = await Profile.findOne({name});
        if(check){
            return res.status(400).json({error:"Profile already exists"});
        }

        const profile = await Profile.create({name: name});
        res.status(201).json({message: "Profile is created successfully",profile});
        
    }
    catch(e){
        console.log(e);
        return res.status(500);
    }
});


// searching profiles by names if there is name in the body 
router.get("/", async(req,res) => {
    try{
        
        const profiles = await Profile.find({});
        if(!profiles){
            return res.status(404).json({error: "Profiles not found"});
        }

        res.status(200).json({
            success: true,
            profiles,
        })   
    }
    catch(e){
        console.log(e);
        res.status(500).json({error: "Internal Server error"});
    }
})



module.exports = router