
import type { Meta, StoryObj } from '@storybook/react-vite';

import { fn } from 'storybook/test';
import BlowingWind from '../components/BlowingWind';

export const ActionsData = {
    onArchiveTask: fn(),
    onPinTask: fn(),
};

const meta = {
    component: BlowingWind,
    title: 'BlowingWind',
    tags: ['autodocs'],
    //👇 Our exports that end in "Data" are not stories.
    excludeStories: /.*Data$/,

} satisfies Meta<typeof BlowingWind>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        text: 'See my approach',
    },
};