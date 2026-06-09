
import type { Meta, StoryObj } from '@storybook/react-vite';

import { fn } from 'storybook/test';
import HeroImage from '../components/HeroImage';

export const ActionsData = {
    onArchiveTask: fn(),
    onPinTask: fn(),
};

const meta = {
    component: HeroImage,
    title: 'HeroImage',
    tags: ['autodocs'],
    //👇 Our exports that end in "Data" are not stories.
    excludeStories: /.*Data$/,

} satisfies Meta<typeof HeroImage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        imgHref: "./weathering_with_you.jpeg",
    },
};