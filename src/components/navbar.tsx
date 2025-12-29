import { HStack, IconButton, Image } from "@chakra-ui/react"
import { IoIosMoon,IoMdSunny } from "react-icons/io";
import { Link } from "react-router"

import { useColorMode } from "./ui/color-mode"

const Navbar = () => {
    const { toggleColorMode, colorMode } = useColorMode()
    return (
        <HStack alignItems="center" justify="space-between" >
            <Link to="/">
                <Image src="/app/images/esiea.png" w={100} alt="ESIEA Logo"/>
            </Link>
            <IconButton title={colorMode === "dark" ? "Basculer en mode sombre": "Basculer en mode clair"} variant="ghost" onClick={toggleColorMode} aria-label="toggle dark mode" name="toggle-theme">
                {colorMode === "dark" ? (<IoIosMoon />) : (<IoMdSunny />)}
            </IconButton>
        </HStack >
    )
}

export default Navbar