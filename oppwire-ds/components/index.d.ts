// Oppwire components: window.Oppwire. Documentation types; the bundle is plain JS on React 18.
import type * as React from 'react';
import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes } from 'react';

export type IconName =
  | 'briefcase' | 'at-sign' | 'camera' | 'play' | 'external-link' | 'bookmark' | 'x' | 'check'
  | 'clock' | 'calendar' | 'triangle-alert' | 'wifi-off' | 'inbox' | 'refresh-cw' | 'key-round'
  | 'cpu' | 'search' | 'chevron-down' | 'eye-off' | 'link' | 'circle-check' | 'circle-x' | 'info' | 'radio'
  | 'sun' | 'list' | 'table-2' | 'plug' | 'copy' | 'command' | 'arrow-right' | 'chevron-left' | 'chevron-right'
  | 'filter' | 'corner-down-left' | 'settings' | 'bookmark-check' | 'sliders-horizontal'
  | 'image' | 'plus' | 'globe' | 'monitor' | 'rotate-ccw' | 'tag' | 'ban' | 'map-pin' | 'trending-up' | 'file-text' | 'trash-2';
export type Source = 'linkedin' | 'x' | 'instagram' | 'youtube';
export type Category = 'opportunity' | 'event' | 'concept' | 'news' | 'noise';

export interface IconProps { name: IconName; size?: number; strokeWidth?: number; spin?: boolean; title?: string; className?: string; }
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'md' | 'sm'; icon?: IconName; iconOnly?: boolean; kbd?: string; children?: ReactNode;
}
export interface KbdProps { children: ReactNode; }
export interface SourceGlyphProps { source: Source; withName?: boolean; }
export interface CategoryChipProps { category: Category; count?: number; }
export interface TagProps { children: ReactNode; }
export interface PriorityBarsProps { value: 0 | 1 | 2 | 3 | 4 | 5; showValue?: boolean; }
export interface DeadlineChipProps { daysLeft?: number; hoursLeft?: number; verb?: 'Closes' | 'Starts'; date?: string; }
export interface PostCardProps {
  source: Source; author: string; seenAgo?: string; title?: string; summary?: string; category: Category;
  priority: 1 | 2 | 3 | 4 | 5; daysLeft?: number; hoursLeft?: number; deadlineVerb?: 'Closes' | 'Starts';
  tags?: string[]; isNew?: boolean; saved?: boolean; compact?: boolean;
  state?: 'default' | 'hover' | 'selected' | 'dismissed';
  onSelect?: () => void; onOpen?: () => void; onSave?: () => void; onDismiss?: () => void; onDone?: () => void; onUndo?: () => void;
}
export interface StatusPillProps { status: 'ok' | 'degraded' | 'broken' | 'offline' | 'syncing' | 'idle'; children?: ReactNode; }
export interface ProviderCardProps {
  name: string; description: string; icon?: IconName; selected?: boolean; meta?: string;
  status?: StatusPillProps['status']; statusLabel?: string; onSelect?: () => void;
}
export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string; hint?: string; error?: string; mono?: boolean; masked?: boolean; trailing?: ReactNode;
}
export interface SwitchProps { label?: string; checked?: boolean; defaultChecked?: boolean; onChange?: (on: boolean) => void; disabled?: boolean; }
export interface BannerProps { tone?: 'error' | 'warn' | 'info' | 'ok'; title?: string; icon?: IconName; action?: ReactNode; children?: ReactNode; }
export interface ToastProps { tone?: 'neutral' | 'ok' | 'warn' | 'error'; title: string; icon?: IconName; action?: ReactNode; onClose?: (() => void) | null; children?: ReactNode; }
export interface EmptyStateProps { icon?: IconName; title: string; action?: ReactNode; size?: 'md' | 'lg'; children?: ReactNode; }

export declare function Icon(props: IconProps): JSX.Element;
export declare function Button(props: ButtonProps): JSX.Element;
export declare function Kbd(props: KbdProps): JSX.Element;
export declare function SourceGlyph(props: SourceGlyphProps): JSX.Element;
export declare function CategoryChip(props: CategoryChipProps): JSX.Element;
export declare function Tag(props: TagProps): JSX.Element;
export declare function PriorityBars(props: PriorityBarsProps): JSX.Element;
export declare function DeadlineChip(props: DeadlineChipProps): JSX.Element | null;
export declare function PostCard(props: PostCardProps): JSX.Element;
export declare function StatusPill(props: StatusPillProps): JSX.Element;
export declare function ProviderCard(props: ProviderCardProps): JSX.Element;
export declare function TextField(props: TextFieldProps): JSX.Element;
export declare function Switch(props: SwitchProps): JSX.Element;
export declare function Banner(props: BannerProps): JSX.Element;
export declare function Toast(props: ToastProps): JSX.Element;
export declare function EmptyState(props: EmptyStateProps): JSX.Element;

export interface NavItemProps { icon: IconName; label: string; count?: number | string; active?: boolean; dot?: boolean; collapsed?: boolean; onClick?: () => void; }
export interface SegmentedOption { value: string; label?: string; icon?: IconName; title?: string; }
export interface SegmentedControlProps { options: SegmentedOption[]; value?: string; defaultValue?: string; onChange?: (v: string) => void; label?: string; size?: 'md' | 'sm'; }
export interface TabsProps { items: { value: string; label: string; count?: number }[]; value?: string; defaultValue?: string; onChange?: (v: string) => void; label?: string; }
export interface SelectOption { value: string; label: string; meta?: string | number; leading?: ReactNode; }
export interface SelectProps { label: string; options: SelectOption[]; multiple?: boolean; selected?: string[]; defaultSelected?: string[]; onChange?: (v: string[]) => void; valueLabel?: string; icon?: IconName; defaultOpen?: boolean; }
export interface FilterChipProps { children: ReactNode; icon?: IconName; pressed?: boolean; defaultPressed?: boolean; onChange?: (on: boolean) => void; }
export interface FeedRow { id?: string; source: Source; author: string; summary: string; category: Category; priority: 1 | 2 | 3 | 4 | 5; daysLeft?: number; hoursLeft?: number; deadlineVerb?: 'Closes' | 'Starts'; seenAgo: string; isNew?: boolean; dismissed?: boolean; }
export interface FeedTableProps { rows: FeedRow[]; selectedIndex?: number; onSelect?: (i: number) => void; density?: 'dense' | 'comfortable'; }
export interface TooltipProps { content: ReactNode; kbd?: string; side?: 'top' | 'bottom'; open?: boolean; children: ReactNode; }
export interface SliderProps { label: string; min?: number; max?: number; step?: number; value?: number; defaultValue?: number; onChange?: (v: number) => void; format?: (v: number) => string; hint?: string; disabled?: boolean; }
export interface CalendarEvent { title: string; category: Category; time?: string; }
export interface CalendarCellProps { day: number; events?: CalendarEvent[]; today?: boolean; selected?: boolean; outside?: boolean; maxEvents?: number; }
export interface AgendaRowProps { date: string; time?: string; title: string; category: Category; source?: Source; location?: string; daysLeft?: number; hoursLeft?: number; verb?: 'Closes' | 'Starts'; selected?: boolean; onSelect?: () => void; }
export interface PairingCodeProps { code: string; secondsLeft?: number; totalSeconds?: number; steps?: string[]; onCopy?: () => void; onRegenerate?: () => void; }
export interface StepperProps { steps: string[]; current: number; }
export interface CommandItem { label: string; icon?: IconName; source?: Source; hint?: string; kbd?: string; }
export interface CommandPaletteProps { groups: { label: string; items: CommandItem[] }[]; activeIndex?: number; defaultQuery?: string; placeholder?: string; }

export declare function NavItem(props: NavItemProps): JSX.Element;
export declare function SegmentedControl(props: SegmentedControlProps): JSX.Element;
export declare function Tabs(props: TabsProps): JSX.Element;
export declare function Select(props: SelectProps): JSX.Element;
export declare function FilterChip(props: FilterChipProps): JSX.Element;
export declare function FeedTable(props: FeedTableProps): JSX.Element;
export declare function Tooltip(props: TooltipProps): JSX.Element;
export declare function Slider(props: SliderProps): JSX.Element;
export declare function CalendarCell(props: CalendarCellProps): JSX.Element;
export declare function AgendaRow(props: AgendaRowProps): JSX.Element;
export declare function PairingCode(props: PairingCodeProps): JSX.Element;
export declare function Stepper(props: StepperProps): JSX.Element;
export declare function CommandPalette(props: CommandPaletteProps): JSX.Element;

export interface SourceRowProps { source: Source; lastSynced?: string; postsToday?: number; health?: 'ok' | 'degraded' | 'broken'; healthLabel?: string; enabled?: boolean; defaultEnabled?: boolean; onToggle?: (on: boolean) => void; }
export interface BrowserRowProps { name: string; meta?: string; online?: boolean; lastSeen?: string; current?: boolean; icon?: IconName; onRevoke?: () => void; defaultConfirming?: boolean; }
export interface SyncIndicatorProps { state: 'idle' | 'syncing' | 'queued' | 'offline'; count?: number; detail?: string; title?: string; onClick?: () => void; }
export interface ChipInputProps { label?: string; value?: string[]; defaultValue?: string[]; onChange?: (v: string[]) => void; placeholder?: string; hint?: string; tone?: 'default' | 'block'; }
export interface BoostRuleProps { condition: string; boost: number; matches?: number; disabled?: boolean; onToggle?: (on: boolean) => void; onDelete?: () => void; }
export interface CheckboxProps { label: string; hint?: string; checked?: boolean; defaultChecked?: boolean; onChange?: (on: boolean) => void; disabled?: boolean; id?: string; }
export interface RadioGroupProps { options: { value: string; label: string; hint?: string; disabled?: boolean }[]; value?: string; defaultValue?: string; onChange?: (v: string) => void; label?: string; name?: string; }
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> { label?: string; hint?: string; }
export interface MediaItem { kind: 'image' | 'video'; src?: string; alt: string; duration?: string; }
export interface MediaStripProps { items: MediaItem[]; more?: number; }
export interface WhyRankedProps { priority: 1 | 2 | 3 | 4 | 5; matched?: string[]; boosts?: string[]; classifier?: string; model?: string; confidence?: number; onReclassify?: () => void; }
export interface DetailPost extends Omit<PostCardProps, 'state' | 'compact' | 'tags' | 'isNew'> { original?: string; date?: string; media?: MediaItem[]; moreMedia?: number; notes?: string; why?: Omit<WhyRankedProps, 'priority' | 'onReclassify'>; }
export interface DetailPanelProps { post: DetailPost; defaultTab?: 'summary' | 'original' | 'why' | 'notes'; overlay?: boolean; onClose?: () => void; onOpen?: () => void; onSave?: () => void; onDone?: () => void; onDismiss?: () => void; onReclassify?: () => void; }
export interface DialogProps { title: string; description?: string; children?: ReactNode; footer?: ReactNode; size?: 'md' | 'sm'; onClose?: () => void; contained?: boolean; }
export interface SkeletonProps { kind?: 'card' | 'row'; count?: number; label?: string; }

export declare function SourceRow(props: SourceRowProps): JSX.Element;
export declare function BrowserRow(props: BrowserRowProps): JSX.Element;
export declare function SyncIndicator(props: SyncIndicatorProps): JSX.Element;
export declare function ChipInput(props: ChipInputProps): JSX.Element;
export declare function BoostRule(props: BoostRuleProps): JSX.Element;
export declare function Checkbox(props: CheckboxProps): JSX.Element;
export declare function RadioGroup(props: RadioGroupProps): JSX.Element;
export declare function Textarea(props: TextareaProps): JSX.Element;
export declare function MediaStrip(props: MediaStripProps): JSX.Element;
export declare function WhyRanked(props: WhyRankedProps): JSX.Element;
export declare function DetailPanel(props: DetailPanelProps): JSX.Element;
export declare function Dialog(props: DialogProps): JSX.Element;
export declare function Skeleton(props: SkeletonProps): JSX.Element;
