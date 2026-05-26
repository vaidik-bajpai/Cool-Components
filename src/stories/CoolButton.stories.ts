
import type { Meta, StoryObj } from '@storybook/react-vite';

import { fn } from 'storybook/test';
import CoolButton from '../components/CoolButton';

export const ActionsData = {
    onArchiveTask: fn(),
    onPinTask: fn(),
};

const meta = {
    component: CoolButton,
    title: 'CoolButton',
    tags: ['autodocs'],
    //👇 Our exports that end in "Data" are not stories.
    excludeStories: /.*Data$/,

} satisfies Meta<typeof CoolButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        text: 'See my approach',
    },
};