export function getExperienceCardId(link?: string) {
    return link?.match(/^\/teaching\/([^/?#]+)\/?$/)?.[1];
}
