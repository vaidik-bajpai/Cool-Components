
import type { Meta, StoryObj } from '@storybook/react-vite';

import { fn } from 'storybook/test';
import CoolGlitchText from '../components/CoolGlitchText';

export const ActionsData = {
    onArchiveTask: fn(),
    onPinTask: fn(),
};

const meta = {
    component: CoolGlitchText,
    title: 'CoolGlitchText',
    tags: ['autodocs'],
    //👇 Our exports that end in "Data" are not stories.
    excludeStories: /.*Data$/,

} satisfies Meta<typeof CoolGlitchText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        text: 'Vaidik Bajpai',
    },
};