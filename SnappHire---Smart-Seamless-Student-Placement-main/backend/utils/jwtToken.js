export const sendToken = (user, statusCode, res, message) => {
  const token = user.getJWTToken();
  const options = {
    expires: new Date(
      Date.now()  + 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    sameSite: "None", // TEMPORARY for local dev; revert to 'None' in production
    secure: true,   // TEMPORARY for local dev; set to true in production
  };


  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    user,
    message,
    token,
  });
};
