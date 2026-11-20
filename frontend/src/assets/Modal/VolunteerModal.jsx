'use client';

import {
  Alert,
  CircularProgress,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  Stack,
  IconButton,
  InputAdornment,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import PhoneIphoneOutlinedIcon from "@mui/icons-material/PhoneIphoneOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import { useRef, useState } from "react";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { API_BASE_URL } from "../../api/api";
import { myTheme } from "../Theme/myTheme";

const VolunteerModal = ({ open, onClose }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const [formValues, setFormValues] = useState({
    name: "",
    phone: "",
    nid: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "idle", message: "" });
  const inFlight = useRef(false);

  const handleChange = (field) => (event) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  // Only digits for phone & NID
  const handleNumberChange = (field) => (event) => {
    const raw = event.target.value || "";
    const digitsOnly = raw.replace(/\D/g, "");
    setFormValues((prev) => ({
      ...prev,
      [field]: digitsOnly,
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 15 * 1024 * 1024) {
      setErrors((e) => ({ ...e, photo: "Choose a JPG, PNG or WEBP image under 15 MB." }));
      return;
    }
    setErrors((e) => ({ ...e, photo: undefined }));

    setImageFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const resetForm = () => {
    setFormValues({ name: "", phone: "", nid: "" });
    setImageFile(null);
    setImagePreview(null);
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (inFlight.current) return;

    const nextErrors = {};
    if (formValues.name.trim().length < 2) nextErrors.name = "Please enter your name.";
    if (!/^(88)?01[3-9]\d{8}$/.test(formValues.phone)) nextErrors.phone = "Enter a valid 11-digit mobile number.";
    if (![10, 13, 17].includes(formValues.nid.length)) nextErrors.nid = "NID must be 10, 13 or 17 digits.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    inFlight.current = true;
    setStatus({ state: "submitting", message: "" });
    try {
      const body = new FormData();
      body.append("name", formValues.name);
      body.append("phone", formValues.phone);
      body.append("nid", formValues.nid);
      if (imageFile) body.append("photo", imageFile);
      const response = await fetch(`${API_BASE_URL}/volunteers`, { method: "POST", body });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.message || "Registration failed. Please try again.");
      }
      resetForm();
      setStatus({ state: "success", message: data.message || "Thank you for registering as a volunteer." });
    } catch (err) {
      setStatus({
        state: "error",
        message: err.message === "Failed to fetch" ? "Cannot reach the server. Please try again." : err.message,
      });
    } finally {
      inFlight.current = false;
    }
  };

  const handleClose = () => {
    if (status.state === "submitting") return;
    setStatus({ state: "idle", message: "" });
    setErrors({});
    onClose();
  };

  const inputSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 3,
      backgroundColor: "#fafafa",
      "& fieldset": {
        borderColor: "#e0e0e0",
      },
      "&:hover fieldset": {
        borderColor: myTheme.palette.green,
      },
      "&.Mui-focused fieldset": {
        borderColor: myTheme.palette.green,
      },
      "& .MuiOutlinedInput-input": {
        paddingY: 1.5,
      },
    },
  };

  return (
    <Dialog
      open={open}
      onClose={(event, reason) => {
        if (reason === "backdropClick") return;
        handleClose();
      }}
      fullWidth
      fullScreen={fullScreen}
      maxWidth="sm"
      disableEscapeKeyDown
      PaperProps={{
        sx: {
          borderRadius: fullScreen ? 0 : 3,
          boxShadow: 6,
        },
      }}
    >
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #e0e0e0",
            bgcolor: "linear-gradient(90deg, #f7f9fb 0%, #ffffff 100%)",
          }}
        >
          <Typography
            variant="h6"
            component="span"
            sx={{ fontWeight: 600, color: myTheme.palette.textColor }}
          >
            Volunteer Registration
          </Typography>
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent
          sx={{
            mt: 3,
            pt: 3,
            pb: 1,
            bgcolor: "#fdfefe",
          }}
        >
          {status.state === "success" ? (
            <Stack alignItems="center" spacing={1.5} sx={{ py: 4, textAlign: "center" }} role="status" aria-live="polite">
              <CheckCircleRoundedIcon sx={{ fontSize: 52, color: "#2e7d32" }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>Registration received</Typography>
              <Typography sx={{ color: myTheme.palette.miniText, maxWidth: 360 }}>{status.message} Our team will contact you soon.</Typography>
            </Stack>
          ) : (
          <Stack spacing={2.5}>
            {status.state === "error" && <Alert severity="error">{status.message}</Alert>}
            <TextField
              fullWidth
              required
              placeholder="Name *"
              value={formValues.name}
              onChange={handleChange("name")}
              error={Boolean(errors.name)}
              helperText={errors.name}
              inputProps={{ "aria-label": "Name", maxLength: 120 }}
              variant="outlined"
              sx={inputSx}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineIcon
                      sx={{ color: myTheme.palette.miniText }}
                    />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              required
              placeholder="Phone No *"
              value={formValues.phone}
              onChange={handleNumberChange("phone")}
              error={Boolean(errors.phone)}
              helperText={errors.phone}
              variant="outlined"
              sx={inputSx}
              inputProps={{
                inputMode: "numeric",
                pattern: "[0-9]*",
                maxLength: 13,
                "aria-label": "Phone number",
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIphoneOutlinedIcon
                      sx={{ color: myTheme.palette.miniText }}
                    />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              required
              placeholder="NID *"
              value={formValues.nid}
              onChange={handleNumberChange("nid")}
              error={Boolean(errors.nid)}
              helperText={errors.nid}
              variant="outlined"
              sx={inputSx}
              inputProps={{
                inputMode: "numeric",
                pattern: "[0-9]*",
                maxLength: 17,
                "aria-label": "NID number",
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CreditCardOutlinedIcon
                      sx={{ color: myTheme.palette.miniText }}
                    />
                  </InputAdornment>
                ),
              }}
            />

            <Box>
              <Typography
                sx={{
                  mb: 1,
                  fontSize: ".9rem",
                  fontWeight: 600,
                  color: myTheme.palette.textColor,
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                }}
              >
                <ImageOutlinedIcon
                  sx={{
                    fontSize: "1rem",
                    color: myTheme.palette.miniText,
                  }}
                />
                Image (Photo)
              </Typography>

              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
                flexWrap="wrap"
              >
                <Button
                  variant="outlined"
                  component="label"
                  sx={{
                    textTransform: "none",
                    borderRadius: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <CloudUploadOutlinedIcon
                    sx={{ fontSize: "1.2rem", color: myTheme.palette.blue }}
                  />
                  Upload Image
                  <input
                    hidden
                    accept="image/jpeg,image/png,image/webp"
                    type="file"
                    onChange={handleImageChange}
                  />
                </Button>

                {imagePreview && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                      sx={{
                        borderRadius: 2,
                        overflow: "hidden",
                        width: 80,
                        height: 80,
                        border: "1px solid #e0e0e0",
                      }}
                    >
                      <Box
                        component="img"
                        src={imagePreview}
                        alt="Preview"
                        sx={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </Box>
                    <Button
                      size="small"
                      variant="text"
                      onClick={handleRemoveImage}
                      sx={{
                        textTransform: "none",
                        color: myTheme.palette.miniText,
                        "&:hover": {
                          color: myTheme.palette.green,
                          backgroundColor: "transparent",
                        },
                      }}
                    >
                      Remove
                    </Button>
                  </Stack>
                )}
              </Stack>
              {errors.photo && <Typography sx={{ color: "error.main", fontSize: ".8rem", mt: 0.75 }}>{errors.photo}</Typography>}
            </Box>
          </Stack>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            p: 2.5,
            pt: 1,
            bgcolor: "#ffffff",
          }}
        >
          {status.state === "success" ? (
            <Button
              onClick={handleClose}
              variant="contained"
              sx={{ textTransform: "none", fontWeight: 600, px: 4, borderRadius: 999, backgroundColor: myTheme.palette.green, "&:hover": { backgroundColor: "#2e7d32" } }}
            >
              Close
            </Button>
          ) : (
            <>
              <Button onClick={handleClose} sx={{ textTransform: "none" }} disabled={status.state === "submitting"}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={status.state === "submitting"}
                startIcon={status.state === "submitting" ? <CircularProgress size={16} color="inherit" /> : null}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  px: 4,
                  borderRadius: 999,
                  boxShadow: "0 4px 10px rgba(0,0,0,0.12)",
                  backgroundColor: myTheme.palette.green,
                  "&:hover": {
                    backgroundColor: "#2e7d32",
                  },
                }}
              >
                {status.state === "submitting" ? "Submitting…" : "Submit"}
              </Button>
            </>
          )}
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default VolunteerModal;
