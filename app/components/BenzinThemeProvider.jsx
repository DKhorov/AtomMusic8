"use client";
import { useMemo } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";

const FONT_STACK = "var(--font-benzin), 'Benzin', sans-serif";
const SF_PRO_STACK = "var(--font-sf-rounded), 'SF Pro Rounded', -apple-system, BlinkMacSystemFont, sans-serif";

export default function BenzinThemeProvider({ children }) {
    const theme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode: "dark",
                },
                typography: {
                    fontFamily: FONT_STACK,
                    fontWeightLight: 500,
                    fontWeightRegular: 500,
                    fontWeightMedium: 500,
                    fontWeightBold: 700,
                },
                components: {
                    MuiTypography: {
                        styleOverrides: {
                            root: { fontFamily: FONT_STACK },
                        },
                    },
                    MuiButton: {
                        styleOverrides: {
                            root: { fontFamily: FONT_STACK },
                        },
                    },
                    MuiInputBase: {
                        styleOverrides: {
                            root: { fontFamily: SF_PRO_STACK },
                            input: { fontFamily: SF_PRO_STACK },
                        },
                    },
                    MuiInputLabel: {
                        styleOverrides: {
                            root: { fontFamily: SF_PRO_STACK },
                        },
                    },
                    MuiFormHelperText: {
                        styleOverrides: {
                            root: { fontFamily: SF_PRO_STACK },
                        },
                    },
                },
            }),
        []
    );

    return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
