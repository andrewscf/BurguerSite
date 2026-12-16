import { Carousel } from "@material-tailwind/react";
import { useSelector } from "react-redux";

export function CarouselDefault(props) {
    const dadosAPI2 = useSelector(state => state.storeB.items)
    const banners = dadosAPI2[0]?.imagens ?? []

    if (!props.carregado || banners.length === 0) {
        return null
    }

    return (
      <Carousel className="rounded-xl aspect-[16/9] w-full" autoplay={true} loop={true}>
        {banners.map((item, indice) =>
        <img
          key={indice}
          src={item.link}
          alt={`Promoção ${indice + 1}`}
          className="h-full w-full object-cover"
        />
        )}
      </Carousel>
    );
}
