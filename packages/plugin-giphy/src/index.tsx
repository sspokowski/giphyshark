import { GiphyFetch } from '@giphy/js-fetch-api';
import { Grid } from '@giphy/react-components';
import type { PluginContext, PluginSettings, TPluginComponentsMapBySlotId, TPluginSlotContext } from '@sharkord/plugin-sdk';
import { IconButton, Popover, PopoverContent, PopoverTrigger } from '@sharkord/ui';
import { Image as ImageIcon } from 'lucide-react';
import React, { useMemo, useState } from 'react';

let pluginSettings: PluginSettings<any> | null = null;

const GiphyPicker: React.FC<TPluginSlotContext> = ({ sendMessage, selectedChannelId }) => {
    const [isOpen, setIsOpen] = useState(false);

    const apiKey = pluginSettings?.get('apiKey') as string | undefined;

    const gf = useMemo(() => {
        if (!apiKey) return null;
        return new GiphyFetch(apiKey);
    }, [apiKey]);

    const fetchGifs = (offset: number) => {
        if (!gf) return Promise.resolve({ data: [], pagination: { total_count: 0, count: 0, offset: 0 } });
        return gf.trending({ offset, limit: 10 });
    };

    const handleGifClick = (gif: any, e: React.SyntheticEvent<HTMLElement, Event>) => {
        e.preventDefault();
        if (selectedChannelId && gif?.images?.original?.url) {
            sendMessage(selectedChannelId, gif.images.original.url);
            setIsOpen(false);
        }
    };

    if (!apiKey) {
        return (
            <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                    <IconButton variant="ghost" size="icon" title="Send a GIF">
                        <ImageIcon className="w-5 h-5" />
                    </IconButton>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-4" side="top" align="end">
                    <div className="text-sm text-center">
                        Please configure your Giphy API Key in the plugin settings.
                    </div>
                </PopoverContent>
            </Popover>
        );
    }

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <IconButton variant="ghost" size="icon" title="Send a GIF">
                    <ImageIcon className="w-5 h-5" />
                </IconButton>
            </PopoverTrigger>
            <PopoverContent className="w-[340px] p-0" side="top" align="end">
                <div className="h-[400px] overflow-y-auto">
                    <div className="p-2">
                        <Grid
                            width={320}
                            columns={2}
                            fetchGifs={fetchGifs}
                            onGifClick={handleGifClick}
                            noLink={true}
                        />
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
};

export const onLoad = async (ctx: PluginContext) => {
    ctx.log("Giphy plugin loading...");

    pluginSettings = await ctx.settings.register([
        {
            key: 'apiKey',
            name: 'Giphy API Key',
            description: 'Your Giphy API Key from developers.giphy.com',
            type: 'string',
            defaultValue: '',
        }
    ]);

    const components: TPluginComponentsMapBySlotId = {
        [PluginSlot.CHAT_ACTIONS]: [GiphyPicker]
    };

    ctx.ui.registerComponents(components);

    ctx.log("Giphy plugin loaded successfully.");
};

export const onUnload = (ctx: PluginContext) => {
    pluginSettings = null;
    ctx.log("Giphy plugin unloaded.");
};
