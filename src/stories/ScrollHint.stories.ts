
import type { Meta, StoryObj } from '@storybook/react-vite';

import { fn } from 'storybook/test';
import ScrollHint from '../components/ScrollHint';

export const ActionsData = {
    onArchiveTask: fn(),
    onPinTask: fn(),
};

const meta = {
    component: ScrollHint,
    title: 'ScrollHint',
    tags: ['autodocs'],
    //👇 Our exports that end in "Data" are not stories.
    excludeStories: /.*Data$/,

} satisfies Meta<typeof ScrollHint>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        text: "0x01 // the problem",
    },
};