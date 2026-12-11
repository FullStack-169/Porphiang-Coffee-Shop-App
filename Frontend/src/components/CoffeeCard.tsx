interface CoffeeCardProps {
    name: string;
    category: string;
    price: number;
    description: string;
}

export default function CoffeeCard( props : CoffeeCardProps) {
    return (
        <article className="coffee-card">
            <h3>{props.name}</h3>
            <p className="description">{props.description}</p>
            <p><strong>฿{props.price}</strong></p>
            <p><strong>ประเภท:</strong> {props.category}</p>
            <input type="number" defaultValue={1}/>
            <br/>
            <button>ใส่ในตะกร้า</button>
        </article>
    );
}