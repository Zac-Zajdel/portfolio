import { createFileRoute } from '@tanstack/react-router';
import { ImageResponse } from 'takumi-js/response';
import scene from '@/assets/scenes/lone-star.svg?raw';
import { site } from '@/lib/site';
import { source } from '@/lib/source';

const sceneUrl = `data:image/svg+xml;base64,${btoa(scene.replace('fill="#000"', 'fill="#ecdcc0"').replace('stroke="#fff"', 'stroke="#a03a15"'))}`;

/** `/og/blogs/image.png` is the site card, `/og/blogs/<slug>/image.png` a post's. */
export const Route = createFileRoute('/og/blogs/$')({
  server: {
    handlers: {
      GET: ({ params }) => {
        const segments = params._splat?.split('/').filter(Boolean) ?? [];
        if (segments.pop() !== 'image.png') {
          return new Response(null, { status: 404 });
        }

        const page = segments.length > 0 ? source.getPage(segments) : undefined;
        if (segments.length > 0 && !page) {
          return new Response(null, { status: 404 });
        }

        return new ImageResponse(
          <Card
            title={page?.data.title ?? site.name}
            description={page?.data.description ?? site.role}
            // Post titles can take two lines and still clear the drawing.
            titleSize={page ? 60 : 82}
          />,
          {
            width: 1200,
            height: 630,
            format: 'png',
            headers: {
              'Cache-Control':
                'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400',
            },
          },
        );
      },
    },
  },
});

function Card({
  title,
  description,
  titleSize,
}: {
  title: string;
  description: string;
  titleSize: number;
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        backgroundColor: '#ecdcc0',
        color: '#2c1c10',
        padding: '64px 72px',
        position: 'relative',
      }}
    >
      <img
        src={sceneUrl}
        alt=""
        width={1200}
        height={315}
        style={{ position: 'absolute', left: 0, bottom: 0, opacity: 0.55 }}
      />
      <div style={{ fontSize: 30, color: '#a03a15', fontWeight: 600 }}>
        zaczajdel.com
      </div>
      <div
        style={{
          fontSize: titleSize,
          fontWeight: 800,
          lineHeight: 1.05,
          marginTop: 20,
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: 32, color: '#66503a', marginTop: 16 }}>
        {description}
      </div>
    </div>
  );
}
