import Box from '@mui/material/Box';
import Greeting from './components/Greeting';
import TrackSearchBar from './components/TrackSearchBar';
import CardStudioBanner from './components/sections/CardStudioBanner';
import PlaylistsSection from './components/sections/PlaylistsSection';
import RecentTracksSection from './components/sections/RecentTracksSection';
import MyUploadsSection from './components/sections/MyUploadsSection';
import UserPlaylistsSection from './components/sections/UserPlaylistsSection';
import WaveSection from './components/sections/WaveSection';
import SubtitlesSection from './components/sections/SubtitlesSection';
import BotPromoSection from './components/sections/BotPromoSection';
import SiteFooter from './components/sections/SiteFooter';

export default function Page() {
  return (
        <Box
            sx={{
              flexGrow: 1,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              pt: { xs: 'calc(44px + env(safe-area-inset-top, 0px))', sm: 6 },
              pb: 0,
              WebkitOverflowScrolling: 'touch',
              '&::-webkit-scrollbar': { display: 'none' }
            }}
        >
          <Greeting />
          <TrackSearchBar />

          <PlaylistsSection title="Главная" />
          <CardStudioBanner />
          <RecentTracksSection title="Недавно слушали" />
          <MyUploadsSection title="Мои загрузки" />
          <UserPlaylistsSection title="Мои плейлисты" />
          <WaveSection title="Треки которые слушают сейчас" />
          <SubtitlesSection title="Треки с субтитрами" />

          <BotPromoSection />
          <SiteFooter />
        </Box>
  );
}
