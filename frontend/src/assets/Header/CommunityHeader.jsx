'use client';

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Box,
    Container,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
    Stack,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import { mainBarData } from "./HeaderData";
import { myTheme } from "../Theme/myTheme";
import logoImg from "../../img/logo/logo.svg";

const CommunityHeader = () => {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const pathname = usePathname();

    const isActive = (url) =>
        url === "/" ? pathname === "/" : pathname?.startsWith(url);

    return (
        <Box component="header" sx={{
            bgcolor: "white",
            position: "sticky",
            top: 0,
            zIndex: 999,
            // A hairline instead of a drop shadow so the active-link bar sits
            // exactly on the header's bottom edge.
            borderBottom: "1px solid #e8eaed",
            boxShadow: "0 1px 8px rgba(0,0,0,.04)",
        }}>
            <Container>
                <Stack direction="row" sx={{
                    // One fixed height for every page; nav items stretch to it.
                    height: { xs: 64, md: 76 },
                    alignItems: "stretch",
                    justifyContent: "space-between",
                    gap: 2,
                }}>
                    <Link href="/" aria-label="Amzad Ali Memorial Foundation home" style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                        <img src={logoImg?.src || logoImg} style={{ height: '3rem', width: 'auto', display: 'block' }} alt="Amzad Ali Memorial Foundation Logo" />
                    </Link>

                    {/* Desktop navigation */}
                    <Stack
                        component="nav"
                        aria-label="Primary navigation"
                        direction="row"
                        sx={{
                            display: { xs: "none", md: "flex" },
                            alignItems: "stretch",
                            columnGap: { md: 2.5, lg: 4 },
                        }}
                    >
                        {mainBarData.map((item) => {
                            const active = isActive(item.url);
                            return (
                                <Box
                                    key={item.url}
                                    component={Link}
                                    href={item.url}
                                    aria-current={active ? "page" : undefined}
                                    sx={{
                                        position: "relative",
                                        display: "flex",
                                        alignItems: "center",
                                        textDecoration: "none",
                                        color: myTheme.palette.blue,
                                        textTransform: "uppercase",
                                        fontWeight: 600,
                                        whiteSpace: "nowrap",
                                        fontSize: { md: ".85rem", lg: ".95rem" },
                                        letterSpacing: { md: "1px", lg: "2px" },
                                        lineHeight: 1,
                                        // Active / hover indicator: flush with the header's bottom edge
                                        // (overlaps the 1px border so there is no gap).
                                        "&::after": {
                                            content: '""',
                                            position: "absolute",
                                            left: 0,
                                            right: 0,
                                            bottom: -1,
                                            height: 3,
                                            borderRadius: "3px 3px 0 0",
                                            bgcolor: myTheme.palette.green,
                                            transform: active ? "scaleX(1)" : "scaleX(0)",
                                            transition: "transform .2s ease",
                                        },
                                        "&:hover::after, &:focus-visible::after": { transform: "scaleX(1)" },
                                        "&:focus-visible": { outline: `2px solid ${myTheme.palette.blue}`, outlineOffset: 4 },
                                    }}
                                >
                                    {item.title}
                                </Box>
                            );
                        })}
                    </Stack>

                    {/* Mobile menu button */}
                    <IconButton
                        aria-label="Open navigation menu"
                        onClick={() => setDrawerOpen(true)}
                        sx={{ display: { xs: "inline-flex", md: "none" }, alignSelf: "center", color: myTheme.palette.blue }}
                    >
                        <MenuIcon />
                    </IconButton>
                </Stack>
            </Container>

            {/* Mobile navigation drawer */}
            <Drawer
                anchor="right"
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                sx={{ display: { md: "none" } }}
                slotProps={{ paper: { sx: { width: "min(80vw, 300px)" } } }}
            >
                <Stack direction="row" sx={{ p: 1, justifyContent: "flex-end" }}>
                    <IconButton aria-label="Close navigation menu" onClick={() => setDrawerOpen(false)}>
                        <CloseIcon />
                    </IconButton>
                </Stack>
                <List component="nav" aria-label="Mobile navigation" sx={{ px: 1 }}>
                    {mainBarData.map((item) => (
                        <ListItemButton
                            key={item.url}
                            component={Link}
                            href={item.url}
                            selected={isActive(item.url)}
                            onClick={() => setDrawerOpen(false)}
                            sx={{ borderRadius: 1 }}
                        >
                            <ListItemText
                                primary={item.title}
                                slotProps={{
                                    primary: {
                                        sx: {
                                            color: myTheme.palette.blue,
                                            textTransform: "uppercase",
                                            fontWeight: 600,
                                        },
                                    },
                                }}
                            />
                        </ListItemButton>
                    ))}
                </List>
            </Drawer>
        </Box>
    )
}

export default CommunityHeader;
