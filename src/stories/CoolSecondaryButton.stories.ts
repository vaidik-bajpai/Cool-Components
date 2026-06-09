
import type { Meta, StoryObj } from '@storybook/react-vite';

import { fn } from 'storybook/test';
import CoolSecondaryButton from '../components/buttons/CoolSecondaryButton';

export const ActionsData = {
    onArchiveTask: fn(),
    onPinTask: fn(),
};

const meta = {
    component: CoolSecondaryButton,
    title: 'CoolSecondaryButton',
    tags: ['autodocs'],
    //👇 Our exports that end in "Data" are not stories.
    excludeStories: /.*Data$/,

} satisfies Meta<typeof CoolSecondaryButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        text: 'Case studies',
    },
};