interface FilterProps {
    value: string;
    setValue: any;
    handleConfirm: any;
}

export default function Filter({ value, setValue, handleConfirm }: FilterProps) {
    return <form className="filter" onSubmit={e => { e.preventDefault(); handleConfirm()}}> 
        <input className="filter-text" type='text' value={value} onChange={e => { setValue(e.target.value)}} />
        <button className="filter-button">ค้นหา</button>
    </form>

}