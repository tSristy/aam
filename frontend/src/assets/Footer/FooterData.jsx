
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import YouTubeIcon from '@mui/icons-material/YouTube';
import FacebookIcon from '@mui/icons-material/Facebook';
import LocationPinIcon from '@mui/icons-material/LocationPin';
import CallIcon from '@mui/icons-material/Call';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';

export const footerIcon = [
    {
        label: 'Facebook',
        icon: <FacebookIcon sx={{ fontSize: '22px', color: '#cacacaff'}}/>,
        // Add the page URL to make the icon a link.
        url: "",
    }, 
    {
        label: 'LinkedIn',
        icon: <LinkedInIcon sx={{ fontSize: '22px', color: '#9b9b9bff'}}/>,
        url: "",
    },
    {
        label: 'YouTube',
        icon: <YouTubeIcon sx={{ fontSize: '22px', color: '#9b9b9bff'}}/>,
        url: "",
    }

]

export const footerInfo = [
      {
        icon: <LocationPinIcon />,
        title: "Address",
        description: `Village Imadpur, P.O. Payari, Upozilla Phulpur, Mymensingh, Postal Code 2250`
    },
    {
        icon: <CallIcon />,
        title: "Mobile",
        description: '+8802-55168031-37'

    },
    {
        icon: <MailOutlineIcon />,
        title: "Email",
        description: "mhoque10@gmail.com"
    }
]

export const FactoryInfo = {
        icon: <MapOutlinedIcon />,
        title: "Area",
        description: 'Fulpur Upazila, Mymensingh, Bangladesh'
    }