export type AboutValue = { title: string; desc: string };
export type AboutMilestone = { year: string; title: string; desc: string };
export type AboutPageContent = {
 eyebrow: string;
 title: string;
 description: string;
 heroImage: string;
 heroOverlayColor?: string;
 heroOverlayOpacity?: number;
 heroEyebrowColor?: string;
 heroTitleColor?: string;
 heroDescriptionColor?: string;
 storyTitle: string;
 story: string;
 story2: string;
 storyImage: string;
 missionTitle: string;
 mission: string;
 visionTitle: string;
 vision: string;
 values: AboutValue[];
 milestones: AboutMilestone[];
};

export const aboutDefaults: AboutPageContent = {
 eyebrow:"THE ANAIRA STORY · EST. 2013",
 title:"Independent thinking. Creative craft. Technology that moves business forward.",
 description:"We bring design, digital growth and business technology together to help ambitious businesses build a stronger presence and operate with confidence.",
 heroImage:"/images/homepage/anaira-workspace.jpg",
 storyTitle:"A practical partner for the way business works today.",
 story:"Established in 2013 in Kullu, Himachal Pradesh, Anaira Graphics & Digital Solution has grown around one simple belief: businesses need connected solutions, not disconnected services. We bring creative design, print, websites, digital marketing and custom software together under one roof.",
 story2:"From a brand identity or a high-impact print campaign to a business website, search strategy or operational software, our work is shaped by the people who use it and the goals it needs to support.",
 storyImage:"/images/homepage/expertise-1.jpg",
 missionTitle:"Make good ideas useful.",
 mission:"We turn business ideas into clear identities, meaningful digital experiences and practical technology — with attention to detail at every stage.",
 visionTitle:"Build relationships that grow.",
 vision:"We aim to be a dependable creative and technology partner for businesses as they adapt, reach new customers and build what comes next.",
 values:[
  {title:"Understand before creating",desc:"We listen to the business, audience and real-world requirement before recommending a solution."},
  {title:"Craft with intention",desc:"We care about the details — from visual consistency and print readiness to usability and implementation."},
  {title:"Connect the disciplines",desc:"Design, marketing, websites and software work better when they support one another."},
  {title:"Stay practical",desc:"We focus on clear communication, useful outcomes and solutions that fit the way a business operates."}
 ],
 milestones:[
  {year:"2013",title:"The beginning",desc:"Anaira was established in Kullu with a focus on graphic design and digital communication."},
  {year:"EXPAND",title:"Creative & digital services",desc:"The work expanded across branding, print, websites, social media and online advertising."},
  {year:"BUILD",title:"Business technology",desc:"Custom software and business systems became an important part of the connected service offering."},
  {year:"TODAY",title:"One connected partner",desc:"Creative, marketing and technology capabilities come together to support evolving business needs."}
 ]
};
