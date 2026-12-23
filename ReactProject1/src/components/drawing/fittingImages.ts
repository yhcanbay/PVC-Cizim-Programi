import doorHandle from '../../assets/kapi_kolu.png';
import hinge from '../../assets/mentese.png';
import windowHandle from '../../assets/pencere_kolu.png';

function load(source: string) {
    const image = new Image();
    image.src = source;
    return image;
}

export const menteseImage = load(hinge);
export const kapiKoluImage = load(doorHandle);
export const pencereKoluImage = load(windowHandle);

/** Wait for this before turning a drawing into a picture; otherwise handles and hinges can be missing. */
export const fittingImagesLoaded = Promise.allSettled(
    [menteseImage, kapiKoluImage, pencereKoluImage].map(image => image.decode())
);
