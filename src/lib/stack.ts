import type { IconType } from 'react-icons';
import { FaAws } from 'react-icons/fa6';
import {
  SiCloudflare,
  SiDrizzle,
  SiGo,
  SiInertia,
  SiLaravel,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiNuxt,
  SiPhp,
  SiPostgresql,
  SiPrisma,
  SiReact,
  SiRust,
  SiTailwindcss,
  SiTanstack,
  SiTypescript,
  SiVercel,
  SiVuedotjs,
} from 'react-icons/si';

type Tool = { name: string; url: string; Icon: IconType };

export const stack: { group: string; tools: Tool[] }[] = [
  {
    group: 'Frontend',
    tools: [
      {
        name: 'TanStack Start',
        url: 'https://tanstack.com/start',
        Icon: SiTanstack,
      },
      { name: 'React', url: 'https://react.dev/', Icon: SiReact },
      { name: 'Next.js', url: 'https://nextjs.org/', Icon: SiNextdotjs },
      { name: 'Vue', url: 'https://vuejs.org/', Icon: SiVuedotjs },
      { name: 'Nuxt', url: 'https://nuxt.com/', Icon: SiNuxt },
      { name: 'Inertia', url: 'https://inertiajs.com/', Icon: SiInertia },
      {
        name: 'Tailwind CSS',
        url: 'https://tailwindcss.com/',
        Icon: SiTailwindcss,
      },
    ],
  },
  {
    group: 'Languages',
    tools: [
      {
        name: 'TypeScript',
        url: 'https://www.typescriptlang.org/',
        Icon: SiTypescript,
      },
      { name: 'Rust', url: 'https://www.rust-lang.org/', Icon: SiRust },
      { name: 'Go', url: 'https://go.dev/', Icon: SiGo },
      { name: 'PHP', url: 'https://www.php.net/', Icon: SiPhp },
    ],
  },
  {
    group: 'Backend',
    tools: [
      { name: 'Laravel', url: 'https://laravel.com/', Icon: SiLaravel },
      { name: 'Node.js', url: 'https://nodejs.org/', Icon: SiNodedotjs },
      {
        name: 'PostgreSQL',
        url: 'https://www.postgresql.org/',
        Icon: SiPostgresql,
      },
      { name: 'MySQL', url: 'https://www.mysql.com/', Icon: SiMysql },
      { name: 'Prisma', url: 'https://www.prisma.io/', Icon: SiPrisma },
      { name: 'Drizzle', url: 'https://orm.drizzle.team/', Icon: SiDrizzle },
    ],
  },
  {
    group: 'Hosting',
    tools: [
      {
        name: 'Laravel Cloud',
        url: 'https://cloud.laravel.com/',
        Icon: SiLaravel,
      },
      { name: 'AWS', url: 'https://aws.amazon.com/', Icon: FaAws },
      {
        name: 'Cloudflare',
        url: 'https://www.cloudflare.com/',
        Icon: SiCloudflare,
      },
      { name: 'Vercel', url: 'https://vercel.com/', Icon: SiVercel },
    ],
  },
];
