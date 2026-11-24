'use client';

import { Box, Grid, Stack, Typography } from "@mui/material";
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { myTheme } from "../Theme/myTheme";
import BtnUrlChange from "../Button/BtnUrlChange";

function shortDate(value) {
    if (!value) return null;
    return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(new Date(`${value}T00:00:00Z`));
}

/**
 * Welfare activity card. `img` is a managed image ({ url, srcset }) or a
 * bundled fallback; `event` comes from the Event Management API.
 */
const ImgCard1 = ({ img, imgUrl, title, amount, amountLabel = "Help Reached", event, learnMoreUrl = "" }) => {
    const image = img || (imgUrl ? { url: typeof imgUrl === "string" ? imgUrl : imgUrl?.src } : null);
    const date = shortDate(event?.effective_date);
    return (
        <Grid container sx={{ height: '100%' }}>
            <Grid size={{ xs: 12, sm: 5 }}>
                <Box component="img"
                    src={image?.url}
                    srcSet={image?.srcset || undefined}
                    sizes="(min-width: 900px) 20vw, (min-width: 600px) 40vw, 100vw"
                    loading="lazy"
                    decoding="async"
                    alt={title || "Amzad Ali Memorial Foundation community support"}
                    sx={{
                        filter: "grayscale(100%)",
                        boxShadow: 1,
                        height: { xs: "240px", sm: "350px" },
                        width: "100%",
                        objectFit: "cover",
                        display: "block",
                        transition: "all 1s ease",
                        '&:hover': { filter: "none" }
                    }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 7 }} sx={{
                bgcolor: myTheme.palette.lightGreen,
                p: { xs: 2.5, sm: 4 },
                display: "flex",
                flexDirection: "column"
            }}>
                <Typography component="h3" variant="h6" sx={{ mb: 1, fontWeight: 600, color: myTheme.palette.textColor }}>{event?.title || title}</Typography>
                <Stack direction="row" spacing={0.75} alignItems="center" sx={{ color: myTheme.palette.textColor, opacity: .85 }}>
                    <PlaceOutlinedIcon sx={{ fontSize: 18 }} />
                    <Typography variant="body2">{event?.location || "Location to be announced"}</Typography>
                </Stack>
                <Box sx={{ mt: 'auto', pt: 2 }}>
                    <Stack direction="row" spacing={2} sx={{
                        mb: 2,
                        justifyContent: "space-between",
                        alignItems: "flex-end",
                        '& .MuiTypography-h4': { fontSize: { xs: '1.5rem', sm: '2.125rem' } },
                    }}>
                        <Box>
                            <Typography variant="subtitle2">Next Date</Typography>
                            <Typography variant="h4" component="p">{date || "TBA"}</Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="subtitle2">{amountLabel}</Typography>
                            <Typography variant="h4" component="p">{amount}</Typography>
                        </Box>
                    </Stack>
                </Box>
                <BtnUrlChange btnDetails={{ btnTitle: "Learn more", url: learnMoreUrl }} />
            </Grid>
        </Grid>
    )
}

export default ImgCard1;
