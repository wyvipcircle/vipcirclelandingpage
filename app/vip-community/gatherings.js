import { communityEvents } from "../content";

export function gatheringHref(id) {
  return `/vip-community/events/${id}`;
}

export function communityGatherings(content) {
  return communityEvents.map(({ id, agenda }, index) => {
    const prefix = `event${index}`;
    return {
      id,
      name: content[prefix + "Name"],
      type: content[prefix + "Type"],
      description: content[prefix + "Description"],
      photo: content[prefix + "Photo"],
      detailPhoto: content[prefix + "DetailPhoto"],
      date: content[prefix + "Date"],
      venue: content[prefix + "Venue"],
      rsvpUrl: content[prefix + "RsvpUrl"],
      agenda: agenda.map((_, position) => ({
        title: content[`${prefix}Agenda${position}Title`],
        description: content[`${prefix}Agenda${position}Description`],
      })).filter(({ title }) => Boolean(title)),
    };
  });
}
