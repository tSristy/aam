'use client';

import bannerImg from "../../img/Embaded/DSC04953.jpg";
import { Box, Container, Divider, Grid, ImageList, ImageListItem, List, ListItem, ListItemIcon, ListItemText, Stack, Typography } from "@mui/material";
import { imageList, initiativeList, propsList, welfareList } from "./CommunityHomepageData";
import Banner from "../../assets/Banner/Banner";
import ColumnStyleCard from "../../assets/Card/ColumnStyleCard";
import { myTheme } from "../../assets/Theme/myTheme";
import HeadingText from "../../assets/Text/HeadingText";
import RowStyleCard from "../../assets/Card/RowStyleCard";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import React, { useState } from "react";
import ImgCard1 from "../../assets/Card/ImgCard1";
import dadaImg from "../../img/Embaded/dada.png";
import img5 from "../../img/Embaded/5.jpg";
import img12 from "../../img/Embaded/12.jpg";
import img15 from "../../img/Embaded/15.jpg";
import BtnUrlChange from "../../assets/Button/BtnUrlChange";
import DonateModal from "../../assets/Modal/DonateModal";
import VolunteerActivismRoundedIcon from '@mui/icons-material/VolunteerActivismRounded';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import Link from "next/link";
import { Button } from "@mui/material";
import { siteImage, siteImageList } from "../../lib/media";
import { TopNewsBlock } from "../../components/public/Articles";

function longDate(value) {
    if (!value) return null;
    return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T00:00:00Z`));
}

function statText(stats, key) {
    const stat = stats.find((s) => s.stat_key === key);
    if (!stat) return '—';
    return `${Number(stat.display_value).toLocaleString('en-US')}${stat.suffix || ''}`;
}

const CommunityHomepage = ({ siteImages = {}, events = {}, topNews = [], stats = [] }) => {
    // Relief figures come from Impact Numbers in the admin panel.
    const reliefAmount = statText(stats, 'relief_families');
    const reliefLastYear = statText(stats, 'relief_last_year');
    const [hoverVar, setHoverVar] = useState(false)
    const [isDonateOpen, setIsDonateOpen] = useState(false);

    // Managed images from the backend; bundled files are only a fallback.
    const banner = siteImage(siteImages, 'home.banner', bannerImg);
    const blindSupportImg = siteImage(siteImages, 'home.welfare.visually_impaired', img15);
    const floodImg = siteImage(siteImages, 'home.welfare.flood_relief', img12);
    const winterImg = siteImage(siteImages, 'home.welfare.winter_clothing', img5);
    const founderImg = siteImage(siteImages, 'home.story.founder', dadaImg);
    const gallery = siteImageList(siteImages, 'home.gallery', imageList.map((i) => i.src));
    const joinProgram = events.join_program;

    return (
        <>
            <DonateModal open={isDonateOpen} onClose={() => setIsDonateOpen(false)} />

            <Banner
                bannerHeight="35rem"
                text={{
                    supportTitle: 'Serving Humanity with Compassion and Dedication',
                    mainTitle: 'Amzad ali memorial foundation',
                    descriptionText: `Empowering society through Education, Health & Development.`
                }}
                img={banner}
                btnDetails={{
                    btnTitle: "Donate",
                    icon: <VolunteerActivismRoundedIcon />,
                    color: true
                }}
                onBtnClick={() => setIsDonateOpen(true)}
                alt="Amzad Ali Memorial Foundation serving communities in Mymensingh" />

            <Box sx={{
                py: { xs: 6, md: 10 },
            }}>
                <Container>
                    <Stack sx={{
                        bgcolor: "white",
                        p: 1,
                        borderRadius: 1,
                        boxShadow: 1,
                        alignItems: "stretch",
                        justifyContent: "space-evenly"
                    }}
                        direction={{ xs: 'column', sm: 'row' }}
                        divider={<Box sx={{ alignSelf: 'stretch', borderTop: { xs: '1px solid', sm: 0 }, borderLeft: { xs: 0, sm: '1px solid' }, borderColor: 'divider' }} />}
                    >

                        {
                            propsList.map(item => (
                                <ColumnStyleCard 
                                    key={item.id} 
                                    item={item} 
                                />
                            ))
                        }


                    </Stack>
                </Container>
            </Box>

            <Box sx={{ pb: { xs: 6, md: 10 } }}>
                <Container>
                    <TopNewsBlock items={topNews} description="Stories, updates and announcements from our programmes." />
                </Container>
            </Box>

            <Box sx={{
                py: { xs: 6, md: 10 },
                bgcolor: myTheme.palette.blue
            }}>
                <Container>
                    <HeadingText
                        title="Core Initiatives"
                        bgBlack="true"
                        givenAlign="center"
                        details={"Beyond technology, we are committed to making a positive impact \n across various sectors."}
                    />
                    <Grid container spacing={4} sx={{ pt: { xs: 5, md: 10 } }}>
                        {initiativeList.map(item => (
                            <Grid size={{ xs: 12, sm: 6 }} key={item.id}>
                                <RowStyleCard item={item} />
                            </Grid>))
                        }
                    </Grid>
                </Container>
            </Box>


            <Box sx={{
                py: { xs: 6, md: 10 },
            }}>
                <Container>
                    <HeadingText title="Welfare Activities" givenAlign="center" details={"Working together to build a stronger, more compassionate community."} />

                    <Grid container sx={{ pt: { xs: 5, md: 10 } }}>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Box component="img"
                                src={blindSupportImg?.url}
                                srcSet={blindSupportImg?.srcset || undefined}
                                sizes="(min-width: 900px) 33vw, 100vw"
                                loading="lazy"
                                decoding="async"
                                alt="Weekly Support for Visually Impaired Individuals"
                                sx={{
                                    filter: "grayscale(100%)",
                                    boxShadow: 1,
                                    height: { xs: "240px", sm: "300px", md: "500px" },
                                    width: "100%",
                                    // borderRadius: 2,
                                    objectFit: "cover",
                                    transition: "all 1s ease",
                                    '&:hover': {
                                        filter: "none"
                                    }
                                }} />
                        </Grid>
                        <Grid size={{ xs: 12, md: 8 }}>
                            <Box sx={{ p: { xs: 2, md: 5 } }}>
                                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: myTheme.palette.textColor }}>Weekly Support for Visually Impaired Individuals</Typography>
                                <Typography sx={{ fontSize: ".9rem", color: myTheme.palette.textColor }}>
                                    Every week, our community organizes and funds eye care initiatives for underprivileged individuals suffering from vision problems.
                                </Typography>
                                <Divider sx={{ my: 4 }} />

                                <List>
                                    <ListItem>
                                        <ListItemIcon>
                                            <CheckCircleIcon sx={{ color: myTheme.palette.yellow }} />
                                        </ListItemIcon>
                                        <ListItemText secondary={
                                            <React.Fragment>
                                                <Typography
                                                    component="span"
                                                    variant="subtitle1"
                                                    sx={{ color: myTheme.palette.textColor, display: 'inline' }}
                                                >
                                                    Free Eye Operations
                                                </Typography>
                                                {" - We sponsor and arrange cataract and other vision-restoring surgeries for those who cannot afford treatment."}
                                            </React.Fragment>
                                        }
                                        />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <CheckCircleIcon sx={{ color: myTheme.palette.yellow }} />
                                        </ListItemIcon>
                                        <ListItemText secondary={
                                            <React.Fragment>
                                                <Typography
                                                    component="span"
                                                    variant="subtitle1"
                                                    sx={{ color: myTheme.palette.textColor, display: 'inline' }}
                                                >
                                                    Medical Equipment
                                                </Typography>
                                                {" - We supply glasses, walking aids, and other necessary tools to help them live more independently.Our mission is to bring light back into the lives of people who have lost their vision due to poverty and lack of medical access."}
                                            </React.Fragment>
                                        }
                                        />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <CheckCircleIcon sx={{ color: myTheme.palette.yellow }} />
                                        </ListItemIcon>
                                        <ListItemText secondary={
                                            <React.Fragment>
                                                <Typography
                                                    component="span"
                                                    variant="subtitle1"
                                                    sx={{ color: myTheme.palette.textColor, display: 'inline' }}
                                                >
                                                    Financial Assistance
                                                </Typography>
                                                {" - We provide transportation costs, medicine, hospital expenses, and post-surgery care."}
                                            </React.Fragment>
                                        }
                                        />
                                    </ListItem>
                                </List>
                            </Box>
                        </Grid>
                    </Grid>


                    <Grid container sx={{ pt: { xs: 5, md: 10 } }} spacing={4}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <ImgCard1 img={floodImg} title="Flood and Disaster Relief Food Distribution" amount={reliefAmount} amountLabel="Families helped" event={events.flood_relief} learnMoreUrl="/our-work/relief-and-welfare" />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <ImgCard1 img={winterImg} title="Winter Clothing Distribution" amount={reliefLastYear} amountLabel="Families last year" event={events.winter_clothing} learnMoreUrl="/our-work/relief-and-welfare" />
                        </Grid>
                    </Grid>
                </Container>

                <Container sx={{
                    pt: { xs: 6, md: 10 }
                }}>
                    <HeadingText title="Donation, Eid Zakat & Collaboration" details={"We believe in building a stronger, more compassionate society by standing beside those who need help the most. Every project is fueled by community donations, volunteer work, and the belief that small acts of kindness can create lasting change."} givenAlign="center" />

                    <Grid container spacing={2} sx={{ py: { xs: 5, md: 10 } }}>
                        {
                            welfareList.map(item => (
                                <Grid size={{ xs: 12, md: 6, lg: 3 }} key={item.id}>
                                    <ColumnStyleCard type={2} item={item} />
                                </Grid>
                            ))
                        }
                    </Grid>
                </Container>

                {/* Section A: Join Our Program (title, date and location from Event Management) */}
                <Container id="join-our-program" component="section" aria-labelledby="join-program-heading" sx={{ scrollMarginTop: '96px', textAlign: 'center', pb: { xs: 4, md: 5 } }}>
                    <Typography sx={{ color: myTheme.palette.green, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', fontSize: '.8rem' }}>
                        Join our program
                    </Typography>
                    <Typography id="join-program-heading" component="h2" sx={{ fontWeight: 600, fontSize: { xs: '1.6rem', md: '2.2rem' }, lineHeight: 1.25, color: myTheme.palette.textColor, mt: 1 }}>
                        {joinProgram?.title || 'Monthly Patient Consultation Activities'}
                    </Typography>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 4 }} justifyContent="center" alignItems="center" sx={{ mt: 2, color: myTheme.palette.textColor }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <EventAvailableOutlinedIcon sx={{ color: myTheme.palette.green }} />
                            <Typography sx={{ fontWeight: 600 }}>{longDate(joinProgram?.effective_date) || 'Date to be announced'}</Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <PlaceOutlinedIcon sx={{ color: myTheme.palette.green }} />
                            <Typography>{joinProgram?.location || 'Location to be announced'}</Typography>
                        </Stack>
                    </Stack>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center" sx={{ mt: 3 }}>
                        <Button component={Link} href="/appointment" variant="contained" sx={{ bgcolor: myTheme.palette.green, fontWeight: 700, px: 3, boxShadow: 'none', '&:hover': { bgcolor: '#65a116', boxShadow: 'none' } }}>
                            Book an appointment
                        </Button>
                        <Button component={Link} href="/volunteer" variant="outlined" sx={{ borderColor: myTheme.palette.green, color: '#4d7c0f', fontWeight: 700 }}>
                            Volunteer with us
                        </Button>
                    </Stack>
                </Container>

                {/* Section B: the original full-width photo gallery */}
                <Box sx={{
                    '--gallery-h': { xs: '320px', md: '450px' },
                    height: 'var(--gallery-h)',
                    overflow: "hidden",
                    position: "relative"
                }}
                    onMouseEnter={() => setHoverVar(true)}
                    onMouseLeave={() => setHoverVar(false)}
                >
                    {hoverVar && <Box sx={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 2
                    }}>
                        <BtnUrlChange btnDetails={{ btnTitle: "join our program", url: "/appointment" }} />
                    </Box>}
                    <Container sx={{
                        animation: "autoScroll 10s ease-in-out infinite alternate",
                        "@keyframes autoScroll": {
                            "0%": { transform: "translateY(0%)" },
                            "100%": { transform: "translateY(calc(-85% + var(--gallery-h)))" },
                        },
                        "@media (prefers-reduced-motion: reduce)": { animation: 'none' },
                    }}>
                        <ImageList
                            variant="masonry"
                            cols={4}
                            gap={8}
                            sx={{ columnCount: { xs: '2 !important', sm: '3 !important', md: '4 !important' } }}
                        >
                            {gallery.map((item, index) => (
                                <ImageListItem key={item.id || index}>
                                    <img
                                        style={{ filter: "grayscale(100%)" }}
                                        src={item.thumb_url || item.url}
                                        alt={item.alt_text || "Foundation programme photo"}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </ImageListItem>
                            ))}
                        </ImageList>
                    </Container>
                </Box>
            </Box>


            <Box sx={{
                py: { xs: 6, md: 10 },
                bgcolor: myTheme.palette.blue
            }}>
                <Container>
                    <HeadingText title="Our Story" bgBlack={true} givenAlign="center" details={"We value personal health and learning. A world where everyone have the brightest smile."} />

                    <Grid container sx={{ pt: { xs: 5, md: 10 }, alignItems: "center" }}>
                        <Grid size={{ xs: 12, md: 8 }}>
                            <Box sx={{ p: { xs: 2, md: 5 } }}>
                                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: "white" }}>A man who dedicated his life to serving the community</Typography>
                                <Typography sx={{ fontSize: ".9rem", color: "white" }}>
                                    Amzad Ali Memorial Foundation was established to honor the memory of Amzad Ali Miah, a man who dedicated his life to serving the community. Inspired by his humanitarian values, the foundation focuses on education, healthcare, social welfare, and community development. Since 2005, it has been working to bring positive change to rural communities in Mymensingh and beyond.
                                </Typography>

                                <Divider sx={{ my: 4, bgcolor: "white" }} />
                                <Typography component={Link} href="/about" sx={{ color: "white", textDecoration: "none", '&:hover': { textDecoration: "underline" } }}>Learn more about us...</Typography>

                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Box
                                component="img"
                                src={founderImg?.url}
                                srcSet={founderImg?.srcset || undefined}
                                sizes="(min-width: 900px) 33vw, 320px"
                                loading="lazy"
                                decoding="async"
                                alt="Amzad Ali Miah, whose humanitarian legacy inspired the foundation"
                                sx={{
                                    // filter: "grayscale(50%)",
                                    boxShadow: 2,
                                    display: "block",
                                    width: "100%",
                                    maxWidth: { xs: 320, md: "100%" },
                                    mx: "auto",
                                    objectFit: "cover",
                                }}
                            />
                        </Grid>
                    </Grid>
                </Container>
            </Box>
        </>
    )
}

export default CommunityHomepage;