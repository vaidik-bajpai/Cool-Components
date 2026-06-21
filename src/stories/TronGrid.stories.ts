import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import TronGrid from "../components/TronGrid";

const meta = {
    title: "Components/TronGrid",
    component: TronGrid,
    tags: ["autodocs"],
    parameters: {
        layout: "fullscreen",
    },
} satisfies Meta<typeof TronGrid>;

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
            React.createElement(TronGrid)
        ),
};