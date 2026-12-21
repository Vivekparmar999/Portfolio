import { ButtonLink } from './customHtml';
import { badgeImage, sendGTMEvent } from '@/helpers/helpers';
export type ProjectCardProps = {
  title: string;
  tagline: string;
  badges: string[];
  year: number;
  github_url: string;
  demo_url: string;
  stars: number;
  priority: number;
  category: string;
};
export default function ProjectCard(props: ProjectCardProps) {
  const slug = props.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const viewId = `view-project-${slug}`;
  const demoId = `demo-project-${slug}`;
  {
    /*
  const [cardId,setCardId]=useState<string>("");
  useEffect(()=>{
    setCardId(props.title.replace(/\s/g,"-").toLowerCase());
  },[props.title]);
*/
  }
  return (
    <article
      data-cursor-focusable="true"
      className="flex flex-col justify-between border border-gray-100/10 rounded-md px-6 py-6 bg-v9-secondary-black transition-colors"
    >
      <div>
        <div className="flex items-center justify-between">
          {props.year ?<div className="text-v9-pink">{props.year}</div>:null}
          {props.stars ? (
            <div className=" text-v9-yellow flex items-center">
              <span className="mr-2">{props.stars}</span>
              <svg
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 16 16"
                width={'14px'}
                height={'14px'}
                fill={'currentcolor'}
              >
                <path
                  fillRule="evenodd"
                  d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25zm0 2.445L6.615 5.5a.75.75 0 01-.564.41l-3.097.45 2.24 2.184a.75.75 0 01.216.664l-.528 3.084 2.769-1.456a.75.75 0 01.698 0l2.77 1.456-.53-3.084a.75.75 0 01.216-.664l2.24-2.183-3.096-.45a.75.75 0 01-.564-.41L8 2.694v.001z"
                ></path>
              </svg>
            </div>
          ) : null}
        </div>
        <h3 className=" text-lg 2xl:text-xl mt-2">{props.title}</h3>
        <div className=" text-v9-light-grey font-light mt-2" dangerouslySetInnerHTML={{__html: props.tagline }}>
        </div>
      </div>
      <div>
        <div className="flex custom-scroll-bar-y justify-start items-center mt-3">
          {props.badges.map((badge, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- External SVG badges use intrinsic sizing; Next.js does not optimize SVGs.
            <img
              key={i}
              className="m-1 opacity-80"
              src={`${badgeImage[badge.toLowerCase()]}`}
              alt={`${badge} technology badge`}
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
        <div className="flex items-center mt-4">
          {props.github_url && (
            <ButtonLink
              href={props.github_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                void sendGTMEvent("project_source_click", { project_title: props.title, link_url: props.github_url });
              }}
              className="mx-1 flex-1"
              id={viewId}
            >
              <span data-cursor={viewId} className="mr-2">
                View Project
              </span>
              <svg
                aria-hidden="true"
                data-cursor={viewId}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width={'14px'}
                height={'14px'}
                fill={'currentcolor'}
              >
                <g data-name="Layer 2">
                  <g data-name="external-link">
                    <rect width="24" height="24" opacity="0"></rect>
                    <path d="M20 11a1 1 0 0 0-1 1v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6a1 1 0 0 0 0-2H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-6a1 1 0 0 0-1-1z"></path>
                    <path d="M16 5h1.58l-6.29 6.28a1 1 0 0 0 0 1.42 1 1 0 0 0 1.42 0L19 6.42V8a1 1 0 0 0 1 1 1 1 0 0 0 1-1V4a1 1 0 0 0-1-1h-4a1 1 0 0 0 0 2z"></path>
                  </g>
                </g>
              </svg>
            </ButtonLink>
          )}
          {props.demo_url && (
            <ButtonLink
              href={props.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                void sendGTMEvent("project_demo_click", { project_title: props.title, link_url: props.demo_url });
              }}
              className="mx-1 flex-1"
              id={demoId}
            >
              <span data-cursor={demoId} className="mr-2">
                Demo
              </span>
              <svg
                aria-hidden="true"
                data-cursor={demoId}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width={'14px'}
                height={'14px'}
                fill={'currentcolor'}
              >
                <g data-name="Layer 2">
                  <g data-name="external-link">
                    <rect width="24" height="24" opacity="0"></rect>
                    <path d="M20 11a1 1 0 0 0-1 1v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6a1 1 0 0 0 0-2H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-6a1 1 0 0 0-1-1z"></path>
                    <path d="M16 5h1.58l-6.29 6.28a1 1 0 0 0 0 1.42 1 1 0 0 0 1.42 0L19 6.42V8a1 1 0 0 0 1 1 1 1 0 0 0 1-1V4a1 1 0 0 0-1-1h-4a1 1 0 0 0 0 2z"></path>
                  </g>
                </g>
              </svg>
            </ButtonLink>
          )}
        </div>
      </div>
    </article>
  );
}
