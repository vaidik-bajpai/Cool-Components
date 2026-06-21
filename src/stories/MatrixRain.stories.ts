import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import MatrixRain from "../components/MatrixRain";

const meta = {
    title: "Components/MatrixRain",
    component: MatrixRain,
    tags: ["autodocs"],
    parameters: {
        layout: "fullscreen",
    },
} satisfies Meta<typeof MatrixRain>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () =>
        React.createElement(
            "div",
            {
                style: {
                    width: "100vw",
                    height: "100vh",
                    background: "rgb(244, 244, 244)",
                    overflow: "hidden",
                },
            },
            React.createElement(MatrixRain)
        ),
};