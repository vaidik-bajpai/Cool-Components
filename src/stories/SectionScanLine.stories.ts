
import type { Meta, StoryObj } from '@storybook/react-vite';

import { fn } from 'storybook/test';
import SectionScanLine from '../components/SectionScanLine';

export const ActionsData = {
    onArchiveTask: fn(),
    onPinTask: fn(),
};

const meta = {
    component: SectionScanLine,
    title: 'SectionScanLine',
    tags: ['autodocs'],
    excludeStories: /.*Data$/,

} satisfies Meta<typeof SectionScanLine>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};