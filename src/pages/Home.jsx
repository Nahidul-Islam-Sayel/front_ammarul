import Banner from "../components/Banner"
import ProgramsSlider from "../components/ProgramsSlider"
import LecturesSlider from "../components/LecturesSlider"
import Books from "../components/Books"
import Comments from "../components/Comments"

export default function Home() {
    return (
        <>
            <div
                className="h-[600px] w-full bg-no-repeat bg-cover"
                style={{
                    backgroundImage:
                        "url('https://ahmadalsayed.net/_next/image?url=%2Fhomepage%2Fbg1.png&w=1920&q=75')",
                }}
            >

                <Banner></Banner>

            </div>

            <ProgramsSlider />
            <LecturesSlider />
            <Books />
            <Comments />
        </>
    )
}
