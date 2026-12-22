export interface BasePageConfig {
    type: 'about' | 'publication' | 'card' | 'text';
    title: string;
    description?: string;
    meta_description?: string;
}

export interface PublicationPageConfig extends BasePageConfig {
    type: 'publication';
    source: string;
}

export interface TextPageConfig extends BasePageConfig {
    type: 'text';
    source: string;
    pdf?: string;
}

export interface CardItem {
    section?: string;
    title: string;
    subtitle?: string;
    subtitleLink?: string;
    date?: string;
    content?: string;
    tags?: string[];
    link?: string;
    posterUrl?: string;
    image?: string;
    logo?: string;
}

export interface CardPageConfig extends BasePageConfig {
    type: 'card';
    items: CardItem[];
}
