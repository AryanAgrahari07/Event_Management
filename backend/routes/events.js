const express = require("express");
const router = express.Router();
const Event = require("../models/event.js");
const Profile = require("../models/profile.js");

// create event
router.post("/create-event", async(req, res) => {
    try{
        const {starttime, endtime, timezone, profiles} = req.body;
        
        if(!starttime || !endtime || !timezone || !profiles){
            return res.status(400).json({error: "missing required fields"});
        }

        const newevent = await Event.create({
            starttime,
            endtime,
            timezone: timezone || "UTC",
            profiles,
        })

        res.status(201).json({
            message: "event created successfully",
            success: true,
            newevent,
        })
    }
    catch(e){
        console.log(e);
        res.status(500).json({error: "server error"});
    }
});


// getallevents for that user
router.get("/events/:id", async(req, res) => {
   try{
    
    const {id} = req.params;

    if(!id){
        res.status(400).json({error: "missing user id"});
    }

    const events = await Event.find({profiles: id})
    .populate("profiles", "name")
    .sort({starttime: 1});

    res.status(201).json({
        message:"Events fetched", 
        events, 
    });
    
    }catch(e){
        console.log(e);
        res.status(500).json({error: "server error"});
    }
});

//update event and logs
router.put("/update-event/:id", async(req,res) => {
    try{
        const {id} = req.params;
        const data = req.body;

        const event = await Event.findById(id).populate("profiles", "name");;
        if(!event){
            return res.status(404).json({error: "event not found"});
        }
   
        const changedvalue = [];

        const timezoneChanged = data.timezone && event.timezone !== data.timezone;

        if(!timezoneChanged) {
            if(data.starttime && new Date(event.starttime).getTime() !== new Date(data.starttime).getTime()) {
                changedvalue.push(`Start date/time updated`);
            }
          
            if(data.endtime && new Date(event.endtime).getTime() !== new Date(data.endtime).getTime()) {
                changedvalue.push(`End date/time updated`);
            }
        }
      

        if (Array.isArray(data.profiles)) {
            const oldids = event.profiles.map((p) => p._id.toString());
            const newids = data.profiles.map(String);
      
            const changed =
              oldids.length !== newids.length ||
              !oldids.every((id) => newids.includes(id));
      
            if (changed) {
              const allprofiles = await Profile.find({ _id: { $in: data.profiles } }).select("name");
              const names = allprofiles.map((p) => p.name);
              changedvalue.push(`Profiles updated to: ${names.join(", ")}`);
            }
        }

        if(timezoneChanged) {
            changedvalue.push(`Timezone updated from ${event.timezone} to ${data.timezone}`);
        }

        Object.assign(event, data);
        await event.save();

        if(changedvalue.length > 0){
            event.logs.push({
                updatedat: new Date(),
                changes: changedvalue,
            })

            await event.save();
        }

        res.status(201).json({
            message: "event updated"
        })
    }
    catch(e){
        console.log(e);
        res.status(500).json({error: "server error"});
    }
})

module.exports = router