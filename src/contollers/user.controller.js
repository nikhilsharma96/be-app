import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import {uploadCloudinary} from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/apiResponse.js";

const registerUser = asyncHandler(async (req, res) => {
    const {fullName, email, userName, password } = req.body ?? {};

    console.log("Registration details:", { fullName, email, userName, password });

    if (!fullName || !email || !userName || !password) {
        throw new ApiError(400,"Missing required fields");
        // return res.status(400).json({
        //     success: false,
        //     message: "Missing required fields"
        // });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { userName }] });
    if (existingUser) {
        throw new ApiError(409,"User already exists");
    }

    const avatarLocalPath = req.files?.avatar?.[0]?.path;
    const coverImageLocalPath = req.files?.coverImage?.[0]?.path;
    if (!avatarLocalPath) {
        throw new ApiError(400,"Avatar image is required");
    }

    const avatar = await uploadCloudinary(avatarLocalPath, "avatars");
    const coverImage = await uploadCloudinary(coverImageLocalPath, "coverImages");
    if(!avatar){
        throw new ApiError(500,"Failed to upload avatar");
    }

    const user = await User.create({
        fullName,
        email,
        userName,
        password,
        avatar: avatar.secure_url,
        coverImage: coverImage?.secure_url || ""
    });

    const createdUser =  await User.findById(user._id).select("-password -refreshToken");
    if(!createdUser){
        throw new ApiError(500,"Something went wrong while registering the user");
    }

    return res.status(201).json(
        new ApiResponse(201, createdUser, "User registered successfully")
    );
});

export { registerUser };
